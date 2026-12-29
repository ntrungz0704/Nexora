import type { PrismaClient, OrderStatus, PaymentMethod, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors.js';
import { getPrismaClient } from '../../common/prisma.js';
import { maskEmail, maskPhone } from '../../common/pii.js';
import type { CreateOrderInput, OrderDto } from '@nexora/shared';

type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: true };
}>;

type ProductEligibilitySnapshot = {
  id: number;
  name: string;
  status: string;
  stockQuantity: number;
  brandId: number | null;
  category: { id: number; name: string; isActive: boolean } | null;
  brand: { id: number; name: string; isActive: boolean } | null;
};

export class OrderService {
  constructor(private readonly db: PrismaClient = getPrismaClient()) {}
  private assertProductEligibleForOrder(
    prod: ProductEligibilitySnapshot,
    requestedQuantity: number,
  ): void {
    if (prod.status !== 'ACTIVE') {
      throw new AppError(
        400,
        'PRODUCT_UNAVAILABLE',
        prod.status === 'INACTIVE'
          ? `Sản phẩm "${prod.name}" hiện đã ngừng kinh doanh hoặc tạm ẩn.`
          : `Sản phẩm "${prod.name}" hiện không khả dụng để đặt hàng.`,
      );
    }

    if (!prod.category || !prod.category.isActive) {
      throw new AppError(
        400,
        'PRODUCT_UNAVAILABLE',
        `Danh mục của sản phẩm "${prod.name}" hiện đang tạm ẩn.`,
      );
    }

    if (prod.brandId !== null && (!prod.brand || !prod.brand.isActive)) {
      throw new AppError(
        400,
        'PRODUCT_UNAVAILABLE',
        `Thương hiệu của sản phẩm "${prod.name}" hiện đang tạm ẩn.`,
      );
    }

    if (prod.stockQuantity < requestedQuantity) {
      throw new AppError(
        400,
        'INSUFFICIENT_STOCK',
        `Sản phẩm "${prod.name}" không đủ số lượng trong kho (còn ${prod.stockQuantity}).`,
      );
    }
  }

  async createOrder(userId: number | undefined, input: CreateOrderInput): Promise<OrderDto> {
    // 1. Resolve items
    let rawItems: { productId: number; quantity: number }[];

    if (input.items && input.items.length > 0) {
      rawItems = input.items;
    } else if (userId) {
      const cart = await this.db.cart.findUnique({
        where: { userId },
        include: { items: true },
      });
      if (!cart || cart.items.length === 0) {
        throw new AppError(400, 'EMPTY_CART', 'Giỏ hàng của bạn đang trống.');
      }
      rawItems = cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    } else {
      throw new AppError(400, 'EMPTY_ITEMS', 'Đơn hàng phải có ít nhất một sản phẩm.');
    }

    // Aggregate duplicate productId entries while keeping deterministic first-seen order
    const aggregatedItemMap = new Map<number, number>();
    for (const item of rawItems) {
      aggregatedItemMap.set(
        item.productId,
        (aggregatedItemMap.get(item.productId) ?? 0) + item.quantity,
      );
    }
    const aggregatedItems = Array.from(aggregatedItemMap.entries()).map(
      ([productId, quantity]) => ({
        productId,
        quantity,
      }),
    );

    // 2. Fetch products & validate business eligibility + stock
    const productIds = aggregatedItems.map((i) => i.productId);
    const products = await this.db.product.findMany({
      where: { id: { in: productIds } },
      include: {
        category: { select: { id: true, name: true, isActive: true } },
        brand: { select: { id: true, name: true, isActive: true } },
      },
    });

    if (products.length !== aggregatedItems.length) {
      throw new AppError(400, 'PRODUCT_NOT_FOUND', 'Một số sản phẩm trong đơn hàng không tồn tại.');
    }

    const now = new Date();
    const activeFlashSaleItems = await this.db.flashSaleItem.findMany({
      where: {
        productId: { in: productIds },
        flashSale: {
          isActive: true,
          startTime: { lte: now },
          endTime: { gte: now },
        },
      },
      orderBy: [{ flashSalePrice: 'asc' }, { id: 'asc' }],
    });

    const activeFlashSaleMap = new Map<number, (typeof activeFlashSaleItems)[number]>();
    for (const fsi of activeFlashSaleItems) {
      if (!activeFlashSaleMap.has(fsi.productId)) {
        activeFlashSaleMap.set(fsi.productId, fsi);
      }
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotalNumber = 0;
    const orderItemsData: {
      productId: number;
      productName: string;
      productSku: string;
      thumbnailUrl: string | null;
      unitPrice: number;
      quantity: number;
      discountAmount: number;
      subtotal: number;
    }[] = [];
    const flashSaleClaims: {
      flashSaleItemId: number;
      productId: number;
      productName: string;
      quantity: number;
    }[] = [];

    for (const item of aggregatedItems) {
      const prod = productMap.get(item.productId);
      if (!prod) continue;

      this.assertProductEligibleForOrder(prod, item.quantity);

      const regularUnitPrice = Number(prod.salePrice || prod.price);
      let unitPrice = regularUnitPrice;
      const flashItem = activeFlashSaleMap.get(prod.id);

      if (flashItem && Number(flashItem.flashSalePrice) < regularUnitPrice) {
        const remainingQuota = flashItem.quantityLimit - flashItem.quantitySold;
        if (remainingQuota > 0 && item.quantity > remainingQuota) {
          throw new AppError(
            400,
            'FLASH_SALE_LIMIT_EXCEEDED',
            `Sản phẩm "${prod.name}" chỉ còn ${remainingQuota} suất Flash Sale.`,
          );
        }
        if (remainingQuota >= item.quantity) {
          unitPrice = Number(flashItem.flashSalePrice);
          flashSaleClaims.push({
            flashSaleItemId: flashItem.id,
            productId: prod.id,
            productName: prod.name,
            quantity: item.quantity,
          });
        }
      }

      const itemSubtotal = unitPrice * item.quantity;
      subtotalNumber += itemSubtotal;

      orderItemsData.push({
        productId: prod.id,
        productName: prod.name,
        productSku: prod.sku,
        thumbnailUrl: prod.thumbnailUrl,
        unitPrice,
        quantity: item.quantity,
        discountAmount: 0,
        subtotal: itemSubtotal,
      });
    }

    // 3. Coupon validation & discount calculation
    let discountAmountNumber = 0;
    let appliedCouponCode: string | null = null;

    if (input.couponCode) {
      const coupon = await this.db.coupon.findUnique({
        where: { code: input.couponCode.toUpperCase().trim() },
      });

      if (coupon && coupon.isActive) {
        const isNotExpired = !coupon.expiresAt || new Date(coupon.expiresAt) > new Date();
        const meetsMin = subtotalNumber >= Number(coupon.minOrderValue);
        const withinLimit = coupon.usageLimit === null || coupon.usageCount < coupon.usageLimit;

        if (isNotExpired && meetsMin && withinLimit) {
          appliedCouponCode = coupon.code;
          if (coupon.discountType === 'PERCENTAGE') {
            const calculated = (subtotalNumber * Number(coupon.discountValue)) / 100;
            discountAmountNumber = coupon.maxDiscount
              ? Math.min(calculated, Number(coupon.maxDiscount))
              : calculated;
          } else {
            discountAmountNumber = Number(coupon.discountValue);
          }
        }
      }
    }

    // 4. Shipping fee calculation (Free ship if subtotal >= 500,000)
    const shippingFeeNumber = subtotalNumber >= 500000 ? 0 : 30000;
    const totalAmountNumber = Math.max(
      0,
      subtotalNumber - discountAmountNumber + shippingFeeNumber,
    );

    // 5. Transaction with Concurrency & Deadlock Resilience
    let attempts = 0;
    const maxAttempts = 3;
    let createdOrder: OrderWithItems;

    while (true) {
      attempts++;
      const timestampSegment = Date.now().toString().slice(-6);
      const randomSegment = Math.floor(1000 + Math.random() * 9000);
      const orderCode = `NX-${timestampSegment}-${randomSegment}`;

      try {
        createdOrder = await this.db.$transaction(
          async (tx) => {
            // Atomically enforce business eligibility and decrement stock in sorted order before creating the order
            const sortedItems = [...aggregatedItems].sort((a, b) => a.productId - b.productId);
            const inventoryMovements: {
              productId: number;
              quantity: number;
              balanceBefore: number;
              balanceAfter: number;
            }[] = [];

            for (const item of sortedItems) {
              const updateResult = await tx.product.updateMany({
                where: {
                  id: item.productId,
                  status: 'ACTIVE',
                  category: { isActive: true },
                  OR: [{ brandId: null }, { brand: { isActive: true } }],
                  stockQuantity: { gte: item.quantity },
                },
                data: {
                  stockQuantity: { decrement: item.quantity },
                },
              });

              if (updateResult.count === 0) {
                const currentProd = await tx.product.findUnique({
                  where: { id: item.productId },
                  include: {
                    category: { select: { id: true, name: true, isActive: true } },
                    brand: { select: { id: true, name: true, isActive: true } },
                  },
                });
                if (!currentProd) {
                  throw new AppError(
                    400,
                    'PRODUCT_NOT_FOUND',
                    'Một số sản phẩm trong đơn hàng không tồn tại.',
                  );
                }
                this.assertProductEligibleForOrder(currentProd, item.quantity);
                throw new AppError(
                  400,
                  'INSUFFICIENT_STOCK',
                  `Sản phẩm "${currentProd.name}" không đủ số lượng trong kho (còn ${currentProd.stockQuantity}).`,
                );
              }

              const refreshed = await tx.product.findUniqueOrThrow({
                where: { id: item.productId },
              });
              inventoryMovements.push({
                productId: item.productId,
                quantity: item.quantity,
                balanceBefore: refreshed.stockQuantity + item.quantity,
                balanceAfter: refreshed.stockQuantity,
              });
            }

            // Atomically claim Flash Sale quota in deterministic ID order to prevent deadlocks & overselling
            const sortedFlashSaleClaims = [...flashSaleClaims].sort(
              (a, b) => a.flashSaleItemId - b.flashSaleItemId,
            );
            for (const claim of sortedFlashSaleClaims) {
              const txNow = new Date();
              const affected = await tx.$executeRaw`
                UPDATE flash_sale_items fsi
                INNER JOIN flash_sales fs ON fs.id = fsi.flash_sale_id
                SET fsi.quantity_sold = fsi.quantity_sold + ${claim.quantity}
                WHERE fsi.id = ${claim.flashSaleItemId}
                  AND fs.is_active = 1
                  AND fs.start_time <= ${txNow}
                  AND fs.end_time >= ${txNow}
                  AND (fsi.quantity_sold + ${claim.quantity}) <= fsi.quantity_limit
              `;
              if (Number(affected) === 0) {
                throw new AppError(
                  409,
                  'FLASH_SALE_EXHAUSTED',
                  `Suất Flash Sale của sản phẩm "${claim.productName}" vừa hết hoặc chương trình đã kết thúc. Vui lòng thử đặt lại.`,
                );
              }
            }

            const order = await tx.order.create({
              data: {
                orderCode,
                userId: userId ?? null,
                customerName: input.customerName,
                customerEmail: input.customerEmail,
                customerPhone: input.customerPhone,
                shippingAddress: input.shippingAddress,
                province: input.province ?? null,
                district: input.district ?? null,
                ward: input.ward ?? null,
                customerNotes: input.customerNotes ?? null,
                subtotal: subtotalNumber,
                shippingFee: shippingFeeNumber,
                discountAmount: discountAmountNumber,
                totalAmount: totalAmountNumber,
                paymentMethod: (input.paymentMethod as PaymentMethod) || 'COD',
                paymentStatus: 'PENDING',
                orderStatus: 'PENDING',
                couponCode: appliedCouponCode,
                items: {
                  create: orderItemsData.map((item) => ({
                    productId: item.productId,
                    productName: item.productName,
                    productSku: item.productSku,
                    thumbnailUrl: item.thumbnailUrl,
                    unitPrice: item.unitPrice,
                    quantity: item.quantity,
                    discountAmount: item.discountAmount,
                    subtotal: item.subtotal,
                  })),
                },
              },
              include: {
                items: true,
              },
            });

            // Update coupon usage count
            if (appliedCouponCode) {
              await tx.coupon.update({
                where: { code: appliedCouponCode },
                data: { usageCount: { increment: 1 } },
              });
            }

            // Record inventory movement logs inside the same atomic transaction
            for (const movement of inventoryMovements) {
              await tx.inventoryLog.create({
                data: {
                  productId: movement.productId,
                  changeType: 'SALE',
                  quantity: -movement.quantity,
                  balanceBefore: movement.balanceBefore,
                  balanceAfter: movement.balanceAfter,
                  referenceType: 'ORDER',
                  referenceId: orderCode,
                  note: `Bán lẻ qua đơn hàng ${orderCode}`,
                  actorId: userId ?? null,
                },
              });
            }

            // Clear ordered items from authenticated user's cart
            if (userId) {
              const cart = await tx.cart.findUnique({ where: { userId } });
              if (cart) {
                if (!input.items || input.items.length === 0) {
                  await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
                } else {
                  await tx.cartItem.deleteMany({
                    where: {
                      cartId: cart.id,
                      productId: { in: aggregatedItems.map((i) => i.productId) },
                    },
                  });
                }
              }
            }

            return order;
          },
          {
            maxWait: 5000,
            timeout: 10000,
          },
        );
        break;
      } catch (err: unknown) {
        const errorRecord = err as { code?: string; message?: string };
        if (
          errorRecord?.code === 'P2034' ||
          errorRecord?.message?.includes('deadlock') ||
          errorRecord?.message?.includes('write conflict')
        ) {
          // Check if any product became ineligible or ran out of stock in the competing concurrent transaction
          for (const item of aggregatedItems) {
            const currentProd = await this.db.product.findUnique({
              where: { id: item.productId },
              include: {
                category: { select: { id: true, name: true, isActive: true } },
                brand: { select: { id: true, name: true, isActive: true } },
              },
            });
            if (currentProd) {
              this.assertProductEligibleForOrder(currentProd, item.quantity);
            }
          }

          if (attempts < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 50 * attempts));
            continue;
          }
        }
        throw err;
      }
    }

    return this.mapOrderToDto(createdOrder);
  }

  async getOrderByCode(
    orderCode: string,
    context: {
      requester?: { sub: number; role: string; email?: string };
      phone?: string;
      email?: string;
    } = {},
  ): Promise<OrderDto> {
    const normalizedCode = orderCode.trim().toUpperCase();
    const providedPhone = context.phone?.trim() || '';
    const providedEmail = context.email?.trim().toLowerCase() || '';

    // Reject completely unauthenticated requests with no guest verification BEFORE querying DB
    if (!context.requester && !providedPhone && !providedEmail) {
      throw new AppError(
        401,
        'UNAUTHORIZED',
        'Vui lòng đăng nhập hoặc cung cấp số điện thoại/email đặt hàng để xem chi tiết đơn hàng.',
      );
    }

    // Uniform 404 prevents attackers from distinguishing non-existent codes vs unauthorized orders
    const uniformNotFound = () =>
      new AppError(404, 'ORDER_NOT_FOUND', 'Không tìm thấy thông tin đơn hàng phù hợp.');

    const order = await this.db.order.findUnique({
      where: { orderCode: normalizedCode },
      include: { items: true },
    });

    if (!order) {
      throw uniformNotFound();
    }

    // 1. Privileged internal roles (ADMIN / STAFF) follow explicit RBAC
    const isPrivileged = context.requester?.role === 'ADMIN' || context.requester?.role === 'STAFF';
    if (isPrivileged) {
      return this.mapOrderToDto(order);
    }

    // 2. Authenticated customer accessing their own order
    if (
      context.requester &&
      order.userId !== null &&
      Number(order.userId) === Number(context.requester.sub)
    ) {
      return this.mapOrderToDto(order);
    }

    // 3. Guest-order verification policy:
    //    Only orders without an owning account (userId === null) may be looked up via matching phone or email.
    //    Registered customer orders require authenticated owner (or ADMIN/STAFF) access.
    if (order.userId === null && (providedPhone || providedEmail)) {
      const phoneMatches = providedPhone.length > 0 && providedPhone === order.customerPhone.trim();
      const emailMatches =
        providedEmail.length > 0 && providedEmail === order.customerEmail.trim().toLowerCase();

      if (phoneMatches || emailMatches) {
        return this.mapOrderToSanitizedGuestDto(order);
      }
    }

    throw uniformNotFound();
  }

  async trackOrder(
    orderCode: string,
    phone: string,
    requester?: { sub: number; role: string; email?: string },
  ): Promise<OrderDto> {
    const order = await this.db.order.findFirst({
      where: {
        orderCode: orderCode.trim().toUpperCase(),
        customerPhone: phone.trim(),
      },
      include: { items: true },
    });
    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Không tìm thấy thông tin đơn hàng phù hợp.');
    }

    const isPrivileged = requester?.role === 'ADMIN' || requester?.role === 'STAFF';
    const isOwner =
      requester && order.userId !== null && Number(order.userId) === Number(requester.sub);
    if (isPrivileged || isOwner) {
      return this.mapOrderToDto(order);
    }

    // Minimize PII exposure for unauthenticated order tracking responses
    return this.mapOrderToSanitizedGuestDto(order);
  }

  async getUserOrders(userId: number): Promise<OrderDto[]> {
    const orders = await this.db.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map((o) => this.mapOrderToDto(o));
  }

  async cancelOrder(orderCode: string, userId: number, reason: string): Promise<OrderDto> {
    const order = await this.db.order.findUnique({
      where: { orderCode },
      include: { items: true },
    });

    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Không tìm thấy đơn hàng.');
    }

    if (order.userId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền hủy đơn hàng này.');
    }

    if (order.orderStatus !== 'PENDING' && order.orderStatus !== 'CONFIRMED') {
      throw new AppError(
        400,
        'CANNOT_CANCEL',
        `Đơn hàng đang ở trạng thái "${order.orderStatus}", không thể hủy trực tiếp. Vui lòng liên hệ hỗ trợ.`,
      );
    }

    const updated = await this.db.$transaction(async (tx) => {
      const cancelled = await tx.order.update({
        where: { id: order.id },
        data: {
          orderStatus: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason: reason,
        },
        include: { items: true },
      });

      // Restore stock
      for (const item of order.items) {
        if (!item.productId) continue;
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (prod) {
          const newBalance = prod.stockQuantity + item.quantity;
          await tx.product.update({
            where: { id: prod.id },
            data: { stockQuantity: newBalance },
          });

          await tx.inventoryLog.create({
            data: {
              productId: prod.id,
              changeType: 'RETURN',
              quantity: item.quantity,
              balanceBefore: prod.stockQuantity,
              balanceAfter: newBalance,
              referenceType: 'CANCEL_ORDER',
              referenceId: orderCode,
              note: `Hoàn kho do hủy đơn hàng ${orderCode}`,
              actorId: userId,
            },
          });
        }
      }

      return cancelled;
    });

    return this.mapOrderToDto(updated);
  }

  async adminGetOrders(params: {
    status?: OrderStatus;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ orders: OrderDto[]; total: number }> {
    const whereClause: Record<string, unknown> = {};

    if (params.status) {
      whereClause.orderStatus = params.status;
    }

    if (params.search) {
      whereClause.OR = [
        { orderCode: { contains: params.search } },
        { customerName: { contains: params.search } },
        { customerPhone: { contains: params.search } },
        { customerEmail: { contains: params.search } },
      ];
    }

    const [total, orders] = await Promise.all([
      this.db.order.count({ where: whereClause }),
      this.db.order.findMany({
        where: whereClause,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        take: params.limit ?? 20,
        skip: params.offset ?? 0,
      }),
    ]);

    return {
      orders: orders.map((o) => this.mapOrderToDto(o)),
      total,
    };
  }

  async adminUpdateOrderStatus(
    orderId: bigint,
    status?: OrderStatus,
    trackingNumber?: string,
    carrierName?: string,
    paymentStatus?: string,
    actorId?: number,
  ): Promise<OrderDto> {
    const order = await this.db.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Không tìm thấy đơn hàng.');
    }

    const effectivePaymentStatus = paymentStatus || order.paymentStatus;
    if (
      order.paymentMethod === 'VNPAY' &&
      status &&
      ['CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED'].includes(status) &&
      effectivePaymentStatus !== 'PAID'
    ) {
      throw new AppError(
        400,
        'VNPAY_UNPAID_ORDER',
        'Đơn VNPay phải thanh toán thành công (PAID) mới được xác nhận hoặc giao hàng.',
      );
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.orderStatus = status;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (carrierName) updateData.carrierName = carrierName;
    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      if (paymentStatus === 'PAID' && !order.paidAt) {
        updateData.paidAt = new Date();
      }
    }
    if (status === 'DELIVERED') {
      if (order.paymentMethod === 'COD' && !paymentStatus) {
        updateData.paymentStatus = 'PAID';
        updateData.paidAt = new Date();
      }
      if (!order.deliveredAt) {
        updateData.deliveredAt = new Date();
      }
    }
    if (status === 'CANCELLED' && order.orderStatus !== 'CANCELLED') {
      updateData.cancelledAt = new Date();
      updateData.cancellationReason = 'admin_cancelled';
    }

    const isNewlyCancelled = status === 'CANCELLED' && order.orderStatus !== 'CANCELLED';

    const updated = await this.db.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id: orderId },
        data: updateData,
        include: { items: true },
      });

      // Restore stock & write immutable inventory audit log when Admin cancels an order
      if (isNewlyCancelled) {
        for (const item of order.items) {
          if (!item.productId) continue;
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (prod) {
            const newBalance = prod.stockQuantity + item.quantity;
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stockQuantity: newBalance,
                ...(prod.status === 'OUT_OF_STOCK' && newBalance > 0 ? { status: 'ACTIVE' } : {}),
              },
            });
            await tx.inventoryLog.create({
              data: {
                productId: prod.id,
                changeType: 'RETURN',
                quantity: item.quantity,
                balanceBefore: prod.stockQuantity,
                balanceAfter: newBalance,
                referenceType: 'ADMIN_CANCEL',
                referenceId: order.orderCode,
                note: `Hoàn tồn kho từ đơn hàng ${order.orderCode} (Lý do: admin_cancelled)`,
                actorId: actorId ?? null,
              },
            });
          }
        }
      }

      return saved;
    });

    return this.mapOrderToDto(updated);
  }

  private maskAddress(address: string): string {
    const parts = address
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length <= 1) return '*** (địa chỉ đã được ẩn để bảo mật)';
    return `***, ${parts.slice(-2).join(', ')}`;
  }

  private mapOrderToSanitizedGuestDto(order: OrderWithItems): OrderDto {
    const dto = this.mapOrderToDto(order);
    return {
      ...dto,
      customerEmail: maskEmail(dto.customerEmail),
      customerPhone: maskPhone(dto.customerPhone),
      shippingAddress: this.maskAddress(dto.shippingAddress),
      customerNotes: null,
    };
  }

  private mapOrderToDto(order: OrderWithItems): OrderDto {
    return {
      id: order.id.toString(),
      orderCode: order.orderCode,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      shippingAddress: order.shippingAddress,
      province: order.province,
      district: order.district,
      ward: order.ward,
      customerNotes: order.customerNotes,
      subtotal: order.subtotal.toString(),
      shippingFee: order.shippingFee.toString(),
      discountAmount: order.discountAmount.toString(),
      totalAmount: order.totalAmount.toString(),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      couponCode: order.couponCode,
      trackingNumber: order.trackingNumber,
      carrierName: order.carrierName,
      paidAt: order.paidAt ? order.paidAt.toISOString() : null,
      deliveredAt: order.deliveredAt ? order.deliveredAt.toISOString() : null,
      createdAt: order.createdAt.toISOString(),
      items: order.items?.map((item) => ({
        id: item.id.toString(),
        productId: item.productId,
        productName: item.productName,
        productSku: item.productSku,
        thumbnailUrl: item.thumbnailUrl,
        unitPrice: item.unitPrice.toString(),
        quantity: item.quantity,
        discountAmount: item.discountAmount.toString(),
        subtotal: item.subtotal.toString(),
      })),
    };
  }
}

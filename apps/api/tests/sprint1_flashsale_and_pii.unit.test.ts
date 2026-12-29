import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import type { PrismaClient } from '@prisma/client';

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= 'mysql://test:test@127.0.0.1:3306/nexora_unit_test';
process.env.AUTH_SECRET ??= 'unit-test-auth-secret-minimum-32-characters-long';

import { maskEmail, maskPhone } from '../src/common/pii.js';
import { getEnv } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AdminService } from '../src/modules/admin/admin.service.js';
import { AdminController } from '../src/modules/admin/admin.controller.js';
import { createAdminRouter } from '../src/modules/admin/admin.routes.js';
import { OrderService } from '../src/modules/order/order.service.js';

function signToken(sub: number, role: 'CUSTOMER' | 'STAFF' | 'ADMIN'): string {
  return jwt.sign(
    { sub, email: `${role.toLowerCase()}@nexora.io.vn`, role },
    getEnv().AUTH_SECRET,
    { expiresIn: '1h' },
  );
}

describe('PII masking helpers & AdminService.getUsers', () => {
  const createdAt = new Date('2026-12-29T00:00:00.000Z');
  const sampleUsers = [
    {
      id: 10,
      email: 'customer@nexora.io.vn',
      fullName: 'Nguyen Van A',
      phone: '0901234567',
      avatarUrl: null,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      createdAt,
      _count: { wishlists: 2 },
    },
    {
      id: 11,
      email: 'a@example.com',
      fullName: 'Tran Thi B',
      phone: null,
      avatarUrl: null,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      createdAt,
      _count: { wishlists: 0 },
    },
  ];

  it('masks email and phone correctly including edge cases', () => {
    expect(maskEmail('customer@nexora.io.vn')).toBe('cu***@nexora.io.vn');
    expect(maskEmail('a@example.com')).toBe('a***@example.com');
    expect(maskEmail('invalid-email')).toBe('***');

    expect(maskPhone('0901234567')).toBe('090****567');
    expect(maskPhone(' 0987654321 ')).toBe('098****321');
    expect(maskPhone('123456')).toBe('***');
  });

  it('masks email and phone for STAFF and when role is omitted (fail-safe), but keeps full for ADMIN', async () => {
    const findMany = vi.fn().mockResolvedValue(sampleUsers);
    const service = new AdminService({ user: { findMany } } as unknown as PrismaClient);

    const staffResult = await service.getUsers('STAFF');
    expect(staffResult[0]).toMatchObject({
      id: 10,
      email: 'cu***@nexora.io.vn',
      phone: '090****567',
    });
    expect(staffResult[1]).toMatchObject({
      id: 11,
      email: 'a***@example.com',
      phone: null,
    });

    const failSafeResult = await service.getUsers();
    expect(failSafeResult[0]?.email).toBe('cu***@nexora.io.vn');
    expect(failSafeResult[0]?.phone).toBe('090****567');

    const adminResult = await service.getUsers('ADMIN');
    expect(adminResult[0]).toMatchObject({
      id: 10,
      email: 'customer@nexora.io.vn',
      phone: '0901234567',
    });
    expect(adminResult[1]).toMatchObject({
      id: 11,
      email: 'a@example.com',
      phone: null,
    });
  });

  it('enforces PII masking over HTTP GET /api/v1/admin/users with proper RBAC', async () => {
    const findMany = vi.fn().mockResolvedValue(sampleUsers);
    const adminService = new AdminService({ user: { findMany } } as unknown as PrismaClient);
    const app = express();
    app.use(express.json());
    app.use('/api/v1/admin', createAdminRouter(new AdminController(adminService)));
    app.use(errorHandler);

    await request(app).get('/api/v1/admin/users').expect(401);

    await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${signToken(3, 'CUSTOMER')}`)
      .expect(403);

    const staffRes = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${signToken(2, 'STAFF')}`)
      .expect(200);
    expect(staffRes.body.data[0].email).toBe('cu***@nexora.io.vn');
    expect(staffRes.body.data[0].phone).toBe('090****567');
    expect(staffRes.body.data[1].phone).toBeNull();

    const adminRes = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${signToken(1, 'ADMIN')}`)
      .expect(200);
    expect(adminRes.body.data[0].email).toBe('customer@nexora.io.vn');
    expect(adminRes.body.data[0].phone).toBe('0901234567');
  });
});

describe('OrderService.createOrder Flash Sale pricing & atomic quota lock', () => {
  const baseProduct = {
    id: 101,
    name: 'Laptop Gaming Nexora X1',
    sku: 'NX-LAP-101',
    thumbnailUrl: null,
    price: 20000000,
    salePrice: 18000000,
    stockQuantity: 10,
    status: 'ACTIVE',
    brandId: 1,
    category: { id: 1, name: 'Laptop', isActive: true },
    brand: { id: 1, name: 'Nexora', isActive: true },
  };

  const baseInput = (quantity = 2) => ({
    customerName: 'Nguyen Minh Hieu',
    customerEmail: 'hieu@nexora.io.vn',
    customerPhone: '0901234567',
    shippingAddress: '123 Duong Le Loi, Quan 1, TP.HCM',
    paymentMethod: 'COD' as const,
    items: [{ productId: 101, quantity }],
  });

  let mockDb: {
    product: {
      findMany: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      findUniqueOrThrow: ReturnType<typeof vi.fn>;
    };
    flashSaleItem: { findMany: ReturnType<typeof vi.fn> };
    coupon: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    order: { create: ReturnType<typeof vi.fn> };
    inventoryLog: { create: ReturnType<typeof vi.fn> };
    cart: { findUnique: ReturnType<typeof vi.fn> };
    cartItem: { deleteMany: ReturnType<typeof vi.fn> };
    $executeRaw: ReturnType<typeof vi.fn>;
    $transaction: ReturnType<typeof vi.fn>;
  };

  let service: OrderService;

  beforeEach(() => {
    mockDb = {
      product: {
        findMany: vi.fn().mockResolvedValue([baseProduct]),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        findUnique: vi.fn().mockResolvedValue(baseProduct),
        findUniqueOrThrow: vi.fn().mockResolvedValue({ ...baseProduct, stockQuantity: 8 }),
      },
      flashSaleItem: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      coupon: {
        findUnique: vi.fn().mockResolvedValue(null),
        update: vi.fn(),
      },
      order: {
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 99n,
          ...data,
          paidAt: null,
          deliveredAt: null,
          createdAt: new Date('2026-12-29T00:00:00.000Z'),
          items: data.items.create.map((item: Record<string, unknown>, idx: number) => ({
            id: BigInt(idx + 1),
            ...item,
          })),
        })),
      },
      inventoryLog: {
        create: vi.fn().mockResolvedValue({ id: 1n }),
      },
      cart: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
      cartItem: {
        deleteMany: vi.fn(),
      },
      $executeRaw: vi.fn().mockResolvedValue(1),
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(mockDb)),
    };
    service = new OrderService(mockDb as unknown as PrismaClient);
  });

  it('applies active Flash Sale price and atomically increments quantity_sold', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([
      {
        id: 50,
        flashSaleId: 5,
        productId: 101,
        flashSalePrice: 15000000,
        quantityLimit: 5,
        quantitySold: 2,
      },
      {
        id: 51,
        flashSaleId: 6,
        productId: 101,
        flashSalePrice: 16500000,
        quantityLimit: 5,
        quantitySold: 0,
      },
    ]);

    const order = await service.createOrder(undefined, baseInput(2));

    expect(order.subtotal).toBe('30000000');
    expect(order.totalAmount).toBe('30000000');
    expect(order.items?.[0]?.unitPrice).toBe('15000000');
    expect(order.items?.[0]?.subtotal).toBe('30000000');
    expect(mockDb.$executeRaw).toHaveBeenCalledTimes(1);
  });

  it('falls back to regular salePrice/price when no active Flash Sale exists', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([]);

    const order = await service.createOrder(undefined, baseInput(2));

    expect(order.items?.[0]?.unitPrice).toBe('18000000');
    expect(order.subtotal).toBe('36000000');
    expect(mockDb.$executeRaw).not.toHaveBeenCalled();
  });

  it('falls back to regular price when Flash Sale quota is already sold out', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([
      {
        id: 50,
        flashSaleId: 5,
        productId: 101,
        flashSalePrice: 15000000,
        quantityLimit: 5,
        quantitySold: 5,
      },
    ]);

    const order = await service.createOrder(undefined, baseInput(2));

    expect(order.items?.[0]?.unitPrice).toBe('18000000');
    expect(order.subtotal).toBe('36000000');
    expect(mockDb.$executeRaw).not.toHaveBeenCalled();
  });

  it('rejects order with 400 FLASH_SALE_LIMIT_EXCEEDED when requested qty exceeds remaining quota', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([
      {
        id: 50,
        flashSaleId: 5,
        productId: 101,
        flashSalePrice: 15000000,
        quantityLimit: 5,
        quantitySold: 4,
      },
    ]);

    await expect(service.createOrder(undefined, baseInput(2))).rejects.toMatchObject({
      statusCode: 400,
      code: 'FLASH_SALE_LIMIT_EXCEEDED',
    });
    expect(mockDb.$transaction).not.toHaveBeenCalled();
  });

  it('throws 409 FLASH_SALE_EXHAUSTED when atomic update affects 0 rows (race condition)', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([
      {
        id: 50,
        flashSaleId: 5,
        productId: 101,
        flashSalePrice: 15000000,
        quantityLimit: 5,
        quantitySold: 2,
      },
    ]);
    mockDb.$executeRaw.mockResolvedValue(0);

    await expect(service.createOrder(undefined, baseInput(2))).rejects.toMatchObject({
      statusCode: 409,
      code: 'FLASH_SALE_EXHAUSTED',
    });
    expect(mockDb.order.create).not.toHaveBeenCalled();
  });

  it('ignores Flash Sale price when it is not lower than regular unit price', async () => {
    mockDb.flashSaleItem.findMany.mockResolvedValue([
      {
        id: 50,
        flashSaleId: 5,
        productId: 101,
        flashSalePrice: 18500000,
        quantityLimit: 5,
        quantitySold: 0,
      },
    ]);

    const order = await service.createOrder(undefined, baseInput(1));

    expect(order.items?.[0]?.unitPrice).toBe('18000000');
    expect(order.subtotal).toBe('18000000');
    expect(mockDb.$executeRaw).not.toHaveBeenCalled();
  });
});

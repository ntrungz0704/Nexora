import {
  NEXORA_APP_NAME,
  NEXORA_BUSINESS_MODEL,
  NEXORA_ROLES,
  NEXORA_SLOGAN,
  type NexoraRole,
} from '@nexora/config';
import { z } from 'zod';

export { NEXORA_APP_NAME, NEXORA_BUSINESS_MODEL, NEXORA_ROLES, NEXORA_SLOGAN, type NexoraRole };

export const UserRoleSchema = z.enum(NEXORA_ROLES);

export const HealthStatusSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  service: z.string(),
  database: z.enum(['up', 'down']),
  uptimeSeconds: z.number().nonnegative(),
  timestamp: z.string(),
});

export type HealthStatus = z.infer<typeof HealthStatusSchema>;

export const SystemMetaSchema = z.object({
  name: z.string(),
  businessModel: z.literal(NEXORA_BUSINESS_MODEL),
  roles: z.array(z.enum(NEXORA_ROLES)),
  storeSettingsCount: z.number().int().nonnegative(),
  usersCount: z.number().int().nonnegative(),
});

export type SystemMeta = z.infer<typeof SystemMetaSchema>;

export const EchoCheckInputSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, 'Message must be at least 2 characters.')
    .max(120, 'Message must not exceed 120 characters.'),
});

export type EchoCheckInput = z.infer<typeof EchoCheckInputSchema>;

export const EchoCheckResultSchema = z.object({
  valid: z.literal(true),
  message: z.string(),
  receivedAt: z.string(),
});

export type EchoCheckResult = z.infer<typeof EchoCheckResultSchema>;

// --- Auth Schemas ---
export const LoginInputSchema = z.object({
  email: z.string().trim().email('Email không đúng định dạng.'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự.'),
  guestSessionId: z.string().trim().optional(),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const RegisterInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ tên tối thiểu 2 ký tự.')
    .max(100, 'Họ tên tối đa 100 ký tự.'),
  email: z.string().trim().email('Email không đúng định dạng.'),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Số điện thoại phải gồm 10 chữ số (bắt đầu bằng 0).')
    .optional()
    .or(z.literal('')),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự.'),
  guestSessionId: z.string().trim().optional(),
});
export type RegisterInput = z.infer<typeof RegisterInputSchema>;

export const AuthUserSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email(),
  fullName: z.string(),
  phone: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  role: z.enum(NEXORA_ROLES),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

// --- Catalog Schemas ---
export const CategorySchema = z.object({
  id: z.number().int().positive(),
  parentId: z.number().int().positive().nullable().optional(),
  name: z.string(),
  slug: z.string(),
  icon: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  children: z.array(z.any()).optional(),
});
export type CategoryDto = z.infer<typeof CategorySchema>;

export const BrandSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  logoUrl: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
});
export type BrandDto = z.infer<typeof BrandSchema>;

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  brandId: z.number().int().positive().nullable().optional(),
  name: z.string(),
  slug: z.string(),
  sku: z.string(),
  price: z.string(), // Stringified Decimal for precise client handling
  salePrice: z.string().nullable().optional(),
  stockQuantity: z.number().int(),
  thumbnailUrl: z.string().nullable().optional(),
  shortDescription: z.string().nullable().optional(),
  specs: z.record(z.string(), z.any()).nullable().optional(),
  isFeatured: z.boolean(),
  isHot: z.boolean(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'DRAFT']),
  category: z
    .object({
      id: z.number(),
      name: z.string(),
      slug: z.string(),
      isActive: z.boolean().optional(),
    })
    .optional(),
  brand: z
    .object({
      id: z.number(),
      name: z.string(),
      slug: z.string(),
      isActive: z.boolean().optional(),
    })
    .nullable()
    .optional(),
  isPurchasable: z.boolean().optional(),
  unavailableReason: z.string().nullable().optional(),
});
export type ProductDto = z.infer<typeof ProductSchema>;

export const BannerSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  imageUrl: z.string(),
  linkUrl: z.string().nullable().optional(),
  placement: z.string(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
});
export type BannerDto = z.infer<typeof BannerSchema>;

export const CartItemSchema = z.object({
  id: z.string(),
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  product: ProductSchema,
});
export type CartItemDto = z.infer<typeof CartItemSchema>;

export const CartSummarySchema = z.object({
  items: z.array(CartItemSchema),
  totalItems: z.number().int().nonnegative(),
  subtotal: z.string(),
});
export type CartSummaryDto = z.infer<typeof CartSummarySchema>;

// --- API Envelopes ---
export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta: {
    timestamp: string;
  };
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorEnvelope {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

// --- Order & Checkout Schemas ---
export const OrderStatusEnum = z.enum([
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED',
  'RETURNED',
]);
export type OrderStatus = z.infer<typeof OrderStatusEnum>;

export const PaymentMethodEnum = z.enum(['COD', 'VNPAY', 'VIETQR', 'BANK_TRANSFER']);
export type PaymentMethod = z.infer<typeof PaymentMethodEnum>;

export const PaymentStatusEnum = z.enum([
  'PENDING',
  'PAID',
  'FAILED',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
]);
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>;

export const CreateOrderItemInputSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export const CreateOrderInputSchema = z.object({
  customerName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự.'),
  customerEmail: z.string().trim().email('Email không đúng định dạng.'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số.'),
  shippingAddress: z.string().trim().min(5, 'Địa chỉ giao hàng tối thiểu 5 ký tự.'),
  province: z.string().optional(),
  district: z.string().optional(),
  ward: z.string().optional(),
  customerNotes: z.string().optional(),
  paymentMethod: PaymentMethodEnum.default('COD'),
  couponCode: z.string().trim().optional(),
  items: z.array(CreateOrderItemInputSchema).optional(),
});
export type CreateOrderInput = z.infer<typeof CreateOrderInputSchema>;

export const TrackOrderInputSchema = z.object({
  orderCode: z.string().trim().min(3, 'Mã đơn hàng không hợp lệ.'),
  phone: z.string().trim().min(9, 'Số điện thoại không hợp lệ.'),
});
export type TrackOrderInput = z.infer<typeof TrackOrderInputSchema>;

export const OrderItemDtoSchema = z.object({
  id: z.string(),
  productId: z.number().nullable().optional(),
  productName: z.string(),
  productSku: z.string(),
  thumbnailUrl: z.string().nullable().optional(),
  unitPrice: z.string(),
  quantity: z.number().int(),
  discountAmount: z.string(),
  subtotal: z.string(),
});
export type OrderItemDto = z.infer<typeof OrderItemDtoSchema>;

export const OrderDtoSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  customerName: z.string(),
  customerEmail: z.string(),
  customerPhone: z.string(),
  shippingAddress: z.string(),
  province: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  ward: z.string().nullable().optional(),
  customerNotes: z.string().nullable().optional(),
  subtotal: z.string(),
  shippingFee: z.string(),
  discountAmount: z.string(),
  totalAmount: z.string(),
  refundedTotal: z.string().optional(),
  paymentMethod: PaymentMethodEnum,
  paymentStatus: PaymentStatusEnum,
  orderStatus: OrderStatusEnum,
  couponId: z.number().int().positive().nullable().optional(),
  couponCode: z.string().nullable().optional(),
  trackingNumber: z.string().nullable().optional(),
  carrierName: z.string().nullable().optional(),
  paidAt: z.string().nullable().optional(),
  deliveredAt: z.string().nullable().optional(),
  createdAt: z.string(),
  items: z.array(OrderItemDtoSchema).optional(),
});
export type OrderDto = z.infer<typeof OrderDtoSchema>;

// --- Marketing Schemas ---
export const CouponDtoSchema = z.object({
  id: z.number(),
  code: z.string(),
  description: z.string().nullable().optional(),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.string(),
  minOrderValue: z.string(),
  maxDiscount: z.string().nullable().optional(),
  isActive: z.boolean(),
  expiresAt: z.string().nullable().optional(),
});
export type CouponDto = z.infer<typeof CouponDtoSchema>;

export const PostDtoSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().nullable().optional(),
  content: z.string(),
  thumbnailUrl: z.string().nullable().optional(),
  category: z.string(),
  views: z.number(),
  publishedAt: z.string().nullable().optional(),
});
export type PostDto = z.infer<typeof PostDtoSchema>;

export const FlashSaleItemDtoSchema = z.object({
  id: z.number(),
  productId: z.number(),
  flashSalePrice: z.string(),
  quantityLimit: z.number(),
  quantitySold: z.number(),
  product: ProductSchema,
});
export type FlashSaleItemDto = z.infer<typeof FlashSaleItemDtoSchema>;

export const FlashSaleDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  isActive: z.boolean(),
  items: z.array(FlashSaleItemDtoSchema),
});
export type FlashSaleDto = z.infer<typeof FlashSaleDtoSchema>;

// --- AI Systems Schemas ---
export const AiChatbotQueryInputSchema = z.object({
  message: z.string().trim().min(1, 'Vui lòng nhập tin nhắn.'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      }),
    )
    .optional(),
});
export type AiChatbotQueryInput = z.infer<typeof AiChatbotQueryInputSchema>;

export const AiSurveyInputSchema = z.object({
  persona: z.string(), // 'gaming' | 'office' | 'creator' | 'developer' | 'business'
  budgetRange: z.string(), // 'under-15m' | '15m-25m' | '25m-40m' | 'above-40m'
  categoryPreference: z.string().optional(), // 'laptop' | 'laptop-gaming' | 'pc' | 'parts'
  priority: z.string().optional(), // 'performance' | 'durability' | 'screen' | 'battery'
  brandPreference: z.string().optional(),
});
export type AiSurveyInput = z.infer<typeof AiSurveyInputSchema>;

export const AiRecommendationRoleSchema = z.object({
  role: z.enum(['BEST_MATCH', 'BEST_VALUE', 'TOP_PERFORMANCE']),
  roleTitle: z.string(),
  score: z.number(),
  product: ProductSchema,
  reasons: z.array(z.string()),
  tradeOffs: z.string().optional(),
});
export type AiRecommendationRole = z.infer<typeof AiRecommendationRoleSchema>;

export const AiCompareInputSchema = z.object({
  productIds: z.array(z.number().int().positive()).min(2).max(4),
  userPersona: z.string().optional(),
});
export type AiCompareInput = z.infer<typeof AiCompareInputSchema>;

export const AiProductChatInputSchema = z.object({
  productId: z.number().int().positive(),
  question: z.string().trim().min(2, 'Vui lòng nhập câu hỏi.'),
  sessionId: z.string().optional(),
});
export type AiProductChatInput = z.infer<typeof AiProductChatInputSchema>;

// --- Admin Schemas ---
export const AdminRevenueDaySchema = z.object({
  date: z.string(),
  isoDate: z.string(),
  revenue: z.number(),
  orders: z.number(),
});
export type AdminRevenueDayDto = z.infer<typeof AdminRevenueDaySchema>;

export const AdminOrderStatusBreakdownSchema = z.object({
  pending: z.number(),
  shipping: z.number(),
  completed: z.number(),
  cancelled: z.number(),
  total: z.number(),
});
export type AdminOrderStatusBreakdownDto = z.infer<typeof AdminOrderStatusBreakdownSchema>;

export const AdminDashboardSummarySchema = z.object({
  totalRevenue: z.string(),
  ordersCount: z.number(),
  customersCount: z.number(),
  productsCount: z.number(),
  activeProductsCount: z.number().optional(),
  lowStockCount: z.number(),
  outOfStockCount: z.number().optional(),
  totalUnitsInStock: z.number().optional(),
  totalUnitsSold: z.number().optional(),
  pendingOrdersCount: z.number().optional(),
  revenueLast7Days: z.array(AdminRevenueDaySchema).optional(),
  orderStatusBreakdown: AdminOrderStatusBreakdownSchema.optional(),
  lowStockProducts: z.array(ProductSchema).optional(),
  recentOrders: z.array(OrderDtoSchema),
});
export type AdminDashboardSummaryDto = z.infer<typeof AdminDashboardSummarySchema>;

// --- Phase B: Profile & Account Management Schemas ---
export const UpdateProfileInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ tên tối thiểu 2 ký tự.')
    .max(150, 'Họ tên tối đa 150 ký tự.'),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Số điện thoại phải gồm 10 chữ số (bắt đầu bằng 0).')
    .optional()
    .or(z.literal('')),
  avatarUrl: z
    .string()
    .trim()
    .url('Đường dẫn ảnh đại diện không hợp lệ.')
    .optional()
    .or(z.literal('')),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>;

export const ChangePasswordInputSchema = z
  .object({
    currentPassword: z.string().min(6, 'Mật khẩu hiện tại phải có ít nhất 6 ký tự.'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.')
      .regex(/^(?=.*[A-Za-z])(?=.*\d)/, 'Mật khẩu mới phải bao gồm cả chữ và số.'),
    confirmPassword: z.string().min(8, 'Xác nhận mật khẩu phải có ít nhất 8 ký tự.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
  });
export type ChangePasswordInput = z.infer<typeof ChangePasswordInputSchema>;

// --- Phase B: Customer Address Schemas (customer_addresses) ---
export const CustomerAddressDtoSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  recipientName: z.string(),
  phone: z.string(),
  streetAddress: z.string(),
  ward: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  province: z.string(),
  isDefault: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CustomerAddressDto = z.infer<typeof CustomerAddressDtoSchema>;

export const CreateAddressInputSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, 'Tên người nhận tối thiểu 2 ký tự.')
    .max(150, 'Tên người nhận tối đa 150 ký tự.'),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Số điện thoại phải gồm 10 chữ số (bắt đầu bằng 0).'),
  streetAddress: z
    .string()
    .trim()
    .min(5, 'Địa chỉ đường/phố tối thiểu 5 ký tự.')
    .max(255, 'Địa chỉ tối đa 255 ký tự.'),
  ward: z.string().trim().max(100).optional().or(z.literal('')),
  district: z.string().trim().max(100).optional().or(z.literal('')),
  province: z
    .string()
    .trim()
    .min(2, 'Tỉnh/thành phố không được để trống.')
    .max(100, 'Tỉnh/thành tối đa 100 ký tự.'),
  isDefault: z.boolean().optional().default(false),
});
export type CreateAddressInput = z.infer<typeof CreateAddressInputSchema>;

export const UpdateAddressInputSchema = CreateAddressInputSchema.partial();
export type UpdateAddressInput = z.infer<typeof UpdateAddressInputSchema>;

// --- Phase B: Notifications Schemas ---
export const NotificationDtoSchema = z.object({
  id: z.string(),
  userId: z.number().int().positive(),
  title: z.string(),
  message: z.string(),
  type: z.string(),
  linkUrl: z.string().nullable().optional(),
  isRead: z.boolean(),
  createdAt: z.string(),
});
export type NotificationDto = z.infer<typeof NotificationDtoSchema>;

export const NotificationListDtoSchema = z.object({
  notifications: z.array(NotificationDtoSchema),
  unreadCount: z.number().int().nonnegative(),
});
export type NotificationListDto = z.infer<typeof NotificationListDtoSchema>;

// --- Phase B: Return Requests Schemas ---
export const ReturnRequestStatusEnum = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED',
  'PROCESSING',
  'COMPLETED',
]);
export type ReturnRequestStatus = z.infer<typeof ReturnRequestStatusEnum>;

export const ReturnResolutionEnum = z.enum(['REFUND', 'REPLACE', 'REPAIR']);
export type ReturnResolution = z.infer<typeof ReturnResolutionEnum>;

export const CreateReturnItemInputSchema = z.object({
  orderItemId: z.union([z.string(), z.number()]).transform((val) => String(val)),
  productId: z.number().int().positive().optional(),
  quantity: z.number().int().positive('Số lượng sản phẩm đổi/trả phải lớn hơn 0.'),
  resolution: ReturnResolutionEnum.optional().default('REFUND'),
});
export type CreateReturnItemInput = z.infer<typeof CreateReturnItemInputSchema>;

export const CreateReturnRequestInputSchema = z.object({
  orderId: z
    .union([z.string(), z.number()])
    .transform((val) => String(val))
    .optional(),
  orderCode: z.string().trim().optional(),
  reason: z
    .string()
    .trim()
    .min(3, 'Lý do đổi trả tối thiểu 3 ký tự.')
    .max(255, 'Lý do đổi trả tối đa 255 ký tự.'),
  notes: z.string().trim().max(2000, 'Mô tả chi tiết tối đa 2000 ký tự.').optional().nullable(),
  returnAction: z.enum(['replace', 'refund', 'repair']).optional(),
  images: z.array(z.string()).optional().nullable(),
  items: z
    .array(CreateReturnItemInputSchema)
    .min(1, 'Vui lòng chọn ít nhất 1 sản phẩm để đổi trả.'),
});
export type CreateReturnRequestInput = z.infer<typeof CreateReturnRequestInputSchema>;

export const ReturnItemDtoSchema = z.object({
  id: z.number().int().positive(),
  returnRequestId: z.number().int().positive(),
  orderItemId: z.string(),
  productId: z.number().int().positive().nullable().optional(),
  productName: z.string().optional(),
  productSku: z.string().optional(),
  thumbnailUrl: z.string().nullable().optional(),
  quantity: z.number().int().positive(),
  resolution: ReturnResolutionEnum,
  isResellable: z.boolean(),
  createdAt: z.string(),
});
export type ReturnItemDto = z.infer<typeof ReturnItemDtoSchema>;

export const ReturnAuditLogDtoSchema = z.object({
  id: z.number().int().positive(),
  returnRequestId: z.number().int().positive(),
  fromStatus: ReturnRequestStatusEnum,
  toStatus: ReturnRequestStatusEnum,
  actorId: z.number().int().positive(),
  actorRole: z.string(),
  actorName: z.string().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.string(),
});
export type ReturnAuditLogDto = z.infer<typeof ReturnAuditLogDtoSchema>;

export const ReturnRequestDtoSchema = z.object({
  id: z.number().int().positive(),
  returnCode: z.string(),
  orderId: z.string(),
  orderCode: z.string().optional(),
  userId: z.number().int().positive(),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  reason: z.string(),
  rejectionReason: z.string().nullable().optional(),
  handledBy: z.number().int().positive().nullable().optional(),
  handlerName: z.string().nullable().optional(),
  status: ReturnRequestStatusEnum,
  notes: z.string().nullable().optional(),
  images: z.any().nullable().optional(),
  resolvedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  items: z.array(ReturnItemDtoSchema).optional(),
  auditLogs: z.array(ReturnAuditLogDtoSchema).optional(),
});
export type ReturnRequestDto = z.infer<typeof ReturnRequestDtoSchema>;

export const UpdateReturnStatusItemInputSchema = z.object({
  returnItemId: z.number().int().positive(),
  isResellable: z.boolean().default(false),
});

export const UpdateReturnStatusInputSchema = z.object({
  status: ReturnRequestStatusEnum,
  rejectionReason: z.string().trim().max(255).optional(),
  items: z.array(UpdateReturnStatusItemInputSchema).optional(),
  notes: z.string().trim().max(500).optional(),
});
export type UpdateReturnStatusInput = z.infer<typeof UpdateReturnStatusInputSchema>;

// --- Phase B: Customer Reviews Schemas ---
export const ReviewStatusSchema = z.enum(['APPROVED', 'HIDDEN']);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const ReviewDtoSchema = z.object({
  id: z.number().int().positive(),
  productId: z.number().int().positive(),
  userId: z.number().int().positive(),
  userName: z.string(),
  userAvatar: z.string().nullable().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable().optional(),
  isVerifiedPurchase: z.boolean(),
  status: ReviewStatusSchema.default('APPROVED'),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});
export type ReviewDto = z.infer<typeof ReviewDtoSchema>;

export const CreateReviewInputSchema = z.object({
  rating: z
    .number()
    .int('Số sao phải là số nguyên.')
    .min(1, 'Số sao tối thiểu là 1.')
    .max(5, 'Số sao tối đa là 5.'),
  comment: z
    .string()
    .trim()
    .min(5, 'Nhận xét đánh giá tối thiểu 5 ký tự.')
    .max(1000, 'Nhận xét đánh giá tối đa 1000 ký tự.')
    .optional()
    .or(z.literal('')),
});
export type CreateReviewInput = z.infer<typeof CreateReviewInputSchema>;

export const UpdateReviewInputSchema = CreateReviewInputSchema;
export type UpdateReviewInput = CreateReviewInput;

export const UpdateReviewStatusInputSchema = z.object({
  status: ReviewStatusSchema,
});
export type UpdateReviewStatusInput = z.infer<typeof UpdateReviewStatusInputSchema>;

export const ProductReviewsSummarySchema = z.object({
  averageRating: z.number(),
  totalReviews: z.number(),
  ratingBreakdown: z.object({
    1: z.number(),
    2: z.number(),
    3: z.number(),
    4: z.number(),
    5: z.number(),
  }),
});
export type ProductReviewsSummary = z.infer<typeof ProductReviewsSummarySchema>;

// --- Phase B: Cart Merge Schemas ---
export const MergeCartInputSchema = z.object({
  guestSessionId: z.string().trim().min(5, 'Mã phiên khách không hợp lệ.'),
});
export type MergeCartInput = z.infer<typeof MergeCartInputSchema>;

export const MergeCartResultDtoSchema = z.object({
  cart: CartSummarySchema,
  mergedItemsCount: z.number().int().nonnegative(),
  adjustedItemsCount: z.number().int().nonnegative(),
  warnings: z.array(z.string()).optional(),
});
export type MergeCartResultDto = z.infer<typeof MergeCartResultDtoSchema>;

// --- Store Settings & Audit Logs Schemas ---
export const StoreSettingDtoSchema = z.object({
  id: z.number().int().positive(),
  settingKey: z.string(),
  settingValue: z.string(),
  description: z.string().nullable().optional(),
  updatedAt: z.string(),
});
export type StoreSettingDto = z.infer<typeof StoreSettingDtoSchema>;

export const StoreSettingUpdateItemSchema = z.object({
  settingKey: z
    .string()
    .trim()
    .min(2, 'Khóa cài đặt tối thiểu 2 ký tự.')
    .max(100, 'Khóa cài đặt tối đa 100 ký tự.')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Khóa cài đặt chỉ gồm chữ, số, dấu chấm, gạch ngang hoặc gạch dưới.',
    ),
  settingValue: z.string().trim().max(500, 'Giá trị cài đặt tối đa 500 ký tự.'),
  description: z.string().trim().max(255, 'Mô tả tối đa 255 ký tự.').nullable().optional(),
});
export type StoreSettingUpdateItem = z.infer<typeof StoreSettingUpdateItemSchema>;

export const UpdateStoreSettingsInputSchema = z.object({
  settings: z
    .array(StoreSettingUpdateItemSchema)
    .min(1, 'Cần ít nhất 1 mục cài đặt để cập nhật.')
    .max(50, 'Tối đa 50 mục cài đặt mỗi lần cập nhật.'),
});
export type UpdateStoreSettingsInput = z.infer<typeof UpdateStoreSettingsInputSchema>;

export const AuditLogActorSchema = z.object({
  id: z.number().int().positive(),
  email: z.string(),
  fullName: z.string(),
  role: UserRoleSchema,
});
export type AuditLogActorDto = z.infer<typeof AuditLogActorSchema>;

export const AuditLogDtoSchema = z.object({
  id: z.string(),
  actorId: z.number().int().positive().nullable(),
  actor: AuditLogActorSchema.nullable().optional(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
  createdAt: z.string(),
});
export type AuditLogDto = z.infer<typeof AuditLogDtoSchema>;

export const AuditLogQueryInputSchema = z.object({
  action: z.string().trim().min(1).max(100).optional(),
  entityType: z.string().trim().min(1).max(80).optional(),
  entityId: z.string().trim().min(1).max(100).optional(),
  actorId: z.coerce.number().int().positive().optional(),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
export type AuditLogQueryInput = z.infer<typeof AuditLogQueryInputSchema>;

export const AuditLogListResponseSchema = z.object({
  items: z.array(AuditLogDtoSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});
export type AuditLogListResponseDto = z.infer<typeof AuditLogListResponseSchema>;

export * from './personaScoring.js';

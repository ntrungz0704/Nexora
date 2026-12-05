# 16 — DATABASE MODEL DICTIONARY

**Prisma Schema (`prisma/schema.prisma`):** `26` models, `11` enums, `0` FLOAT/DOUBLE columns (all currency fields use `DECIMAL`).

1. Core Auth & Profile: `User`, `CustomerAddress`, `Notification`, `AuditLog`
2. Catalog & Inventory: `Brand`, `Category` (self-referential hierarchy), `Product`, `ProductImage`, `InventoryLog`, `Wishlist`, `Review`
3. Cart & Marketing: `Cart`, `CartItem`, `Coupon`, `FlashSale`, `FlashSaleItem`, `Banner`, `Post`, `StoreSetting`
4. Order & Returns: `Order`, `OrderItem`, `ReturnRequest`, `ReturnItem`, `ReturnAuditLog`
5. AI Telemetry: `AiAssistantLog`, `ProductAiChatHistory`
6. System Migration Table: `_prisma_migrations` (`8` applied migrations)

- **Future Scope Models (NOT in Prisma/DB yet, matching Owner ERD diagrams):** `suppliers`, `purchase_orders`, `purchase_order_items`, `goods_receipts`, `goods_receipt_items`, `product_cost_states`, `stock_adjustments`, `stock_adjustment_items`, `permissions`, `role_permissions`, `user_permissions`, `payment_transactions`, `order_cost_allocations`, `refunds`, `refund_items`.

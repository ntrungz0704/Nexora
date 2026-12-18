# 06 — PHYSICAL ERD & RECONCILIATION REPORT

- **Database Engine:** MySQL 8.4 LTS (`utf8mb4` / `utf8mb4_unicode_ci`)
- **ORM / Migrations:** Prisma `6.19.3`, **26 models**, **11 enums**, **8 migrations** (`prisma/migrations/20261118162807` to `20261122160000`)

---

## 1. Enums (11)

- `UserRole`: `CUSTOMER | STAFF | ADMIN`
- `UserStatus`: `ACTIVE | INACTIVE`
- `ProductStatus`: `ACTIVE | INACTIVE | OUT_OF_STOCK`
- `OrderStatus`: `PENDING | CONFIRMED | PROCESSING | SHIPPING | DELIVERED | CANCELLED | RETURNED`
- `PaymentMethod`: `COD | VNPAY | VIETQR | BANK_TRANSFER`
- `PaymentStatus`: `PENDING | PAID | FAILED | REFUNDED`
- `CouponDiscountType`: `PERCENTAGE | FIXED`
- `InventoryChangeType`: `IMPORT | EXPORT | SALE | RETURN | ADJUSTMENT`
- `ReturnRequestStatus`: `PENDING | APPROVED | REJECTED | PROCESSING | COMPLETED`
- `ReturnResolution`: `REFUND | REPLACE | REPAIR`
- `ReviewStatus`: `APPROVED | HIDDEN`

---

## 2. Physical Tables Inventory (26 Tables)

| # | Table (`@@map`) | PK Type | Key Columns, Types & Constraints | Foreign Keys & Cascade |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `users` | `INT UNSIGNED` | `email` (`VARCHAR(150)` UQ), `password_hash`, `full_name`, `phone`, `role` (`UserRole`), `status` (`UserStatus`) | — |
| 2 | `customer_addresses` | `INT UNSIGNED` | `user_id`, `recipient_name`, `phone`, `street_address`, `ward`, `district`, `province`, `is_default` | `user_id -> users.id` (`CASCADE`) |
| 3 | `brands` | `INT UNSIGNED` | `name`, `slug` (`VARCHAR(100)` UQ), `logo_url`, `is_active` | — |
| 4 | `categories` | `INT UNSIGNED` | `parent_id`, `name`, `slug` (`VARCHAR(150)` UQ), `icon`, `sort_order`, `is_active` | `parent_id -> categories.id` (`SET NULL`) |
| 5 | `products` | `INT UNSIGNED` | `category_id`, `brand_id`, `name`, `slug` (UQ), `sku` (UQ), `price` (`DECIMAL(18,2)`), `sale_price` (`DECIMAL(18,2)?`), `stock_quantity` (`INT`), `specs` (`JSON?`), `is_featured`, `is_hot`, `status` | `category_id -> categories.id` (`RESTRICT`); `brand_id -> brands.id` (`SET NULL`) |
| 6 | `product_images` | `INT UNSIGNED` | `product_id`, `image_url`, `alt_text`, `sort_order` | `product_id -> products.id` (`CASCADE`) |
| 7 | `banners` | `INT UNSIGNED` | `title`, `image_url`, `link_url`, `placement`, `sort_order`, `is_active` | — |
| 8 | `carts` | `BIGINT UNSIGNED` | `user_id` (UQ?), `guest_session_id` (UQ?) | `user_id -> users.id` (`CASCADE`) |
| 9 | `cart_items` | `BIGINT UNSIGNED` | `cart_id`, `product_id`, `quantity`; `UQ(cart_id, product_id)` | `cart_id -> carts.id` (`CASCADE`); `product_id -> products.id` (`CASCADE`) |
| 10 | `wishlists` | `INT UNSIGNED` | `user_id`, `product_id`; `UQ(user_id, product_id)` | `user_id -> users.id` (`CASCADE`); `product_id -> products.id` (`CASCADE`) |
| 11 | `reviews` | `INT UNSIGNED` | `product_id`, `user_id`, `rating` (`TINYINT`), `comment` (`TEXT?`), `is_verified_purchase`, `status` (`ReviewStatus`); `UQ(user_id, product_id)` | `product_id -> products.id` (`CASCADE`); `user_id -> users.id` (`CASCADE`) |
| 12 | `store_settings` | `INT UNSIGNED` | `setting_key` (UQ), `setting_value`, `description` | — |
| 13 | `audit_logs` | `BIGINT UNSIGNED` | `actor_id?`, `action`, `entity_type`, `entity_id?`, `metadata` (`JSON?`) | `actor_id -> users.id` (`SET NULL`) |
| 14 | `orders` | `BIGINT UNSIGNED` | `order_code` (UQ), `user_id?`, `customer_*`, `subtotal`/`shipping_fee`/`discount_amount`/`total_amount` (`DECIMAL(18,2)`), `payment_method`, `payment_status`, `order_status`, `coupon_code?`, `tracking_number?`, `carrier_name?`, `paid_at?`, `delivered_at?`, `cancelled_at?` | `user_id -> users.id` (`SET NULL`) |
| 15 | `order_items` | `BIGINT UNSIGNED` | `order_id`, `product_id?`, `product_name`, `product_sku`, `unit_price`/`discount_amount`/`subtotal` (`DECIMAL(18,2)`), `cogs_amount` (`DECIMAL(18,2)?` — unused), `quantity` | `order_id -> orders.id` (`CASCADE`); `product_id -> products.id` (`SET NULL`) |
| 16 | `coupons` | `INT UNSIGNED` | `code` (UQ), `discount_type`, `discount_value`/`min_order_value`/`max_discount?` (`DECIMAL(18,2)`), `usage_limit?`, `usage_count`, `starts_at?`, `expires_at?`, `is_active` | — |
| 17 | `flash_sales` | `INT UNSIGNED` | `name`, `start_time`, `end_time`, `is_active` | — |
| 18 | `flash_sale_items` | `INT UNSIGNED` | `flash_sale_id`, `product_id`, `flash_sale_price` (`DECIMAL(18,2)`), `quantity_limit`, `quantity_sold`; `UQ(flash_sale_id, product_id)` | `flash_sale_id -> flash_sales.id` (`CASCADE`); `product_id -> products.id` (`CASCADE`) |
| 19 | `inventory_logs` | `BIGINT UNSIGNED` | `product_id`, `change_type`, `quantity`, `balance_before`, `balance_after`, `reference_type?`, `reference_id?`, `note?`, `actor_id?` | `product_id -> products.id` (`CASCADE`); `actor_id -> users.id` (`SET NULL`) |
| 20 | `posts` | `INT UNSIGNED` | `author_id?`, `title`, `slug` (UQ), `excerpt?`, `content` (`LONGTEXT`), `category`, `views`, `is_published`, `published_at?` | `author_id -> users.id` (`SET NULL`) |
| 21 | `notifications` | `BIGINT UNSIGNED` | `user_id`, `title`, `message` (`TEXT`), `type`, `link_url?`, `is_read` | `user_id -> users.id` (`CASCADE`) |
| 22 | `return_requests` | `INT UNSIGNED` | `return_code` (UQ), `order_id`, `user_id`, `reason`, `rejection_reason?`, `handled_by?`, `status` (`ReturnRequestStatus`), `images` (`JSON?`), `resolved_at?` | `order_id -> orders.id` (`CASCADE`); `user_id -> users.id` (`CASCADE`); `handled_by -> users.id` (`SET NULL`) |
| 23 | `return_items` | `INT UNSIGNED` | `return_request_id`, `order_item_id`, `product_id`, `quantity`, `resolution`, `is_resellable` | `return_request_id` (`CASCADE`); `order_item_id` (`RESTRICT`); `product_id` (`RESTRICT`) |
| 24 | `return_audit_logs` | `INT UNSIGNED` | `return_request_id`, `from_status`, `to_status`, `actor_id`, `actor_role`, `notes?` | `return_request_id` (`CASCADE`); `actor_id -> users.id` (`RESTRICT`) |
| 25 | `ai_assistant_logs` | `BIGINT UNSIGNED` | `user_id?`, `session_id?`, `system_type`, `prompt`, `response` (`LONGTEXT`), `provider`, `model_used?`, `tokens_used?`, `latency_ms?` | — |
| 26 | `product_ai_chat_histories` | `BIGINT UNSIGNED` | `product_id`, `user_id?`, `guest_session_id?`, `user_question`, `ai_answer` (`LONGTEXT`) | `product_id -> products.id` (`CASCADE`) |

---

## 3. ERD Validation & Reconciliation Report

1. **Outdated Repo Docs (`docs/database/ERD.md` & `DATA_DICTIONARY.md`):** Document only 3 tables (`users`, `store_settings`, `audit_logs`) from 2026-11-18 and mark the remaining 23 live tables as `DRAFT / NOT YET DESIGNED`.
2. **Outdated Handover Docs (`docs/15-final-project-handover/09_DATABASE_SCHEMA_AND_ERD.md`):** Documented 24 models / 9 enums / 4 migrations (missing `Review` moderation updates and `ReturnRequest`/`ReturnItem`/`ReturnAuditLog` + `deliveredAt` added in migrations 5–8).
3. **Completely Invalid DOCX ERD (`xuanntt15_...docx` Section 4.4):** Documents ULID/PostgreSQL tables for an LMS (`Courses`, `Chapters`, `Documents`, `Enrollments`, `Reminders`, `Questions`, `Codes`, `Transactions` MoMo/VNPay). **100% incompatible with Nexora.**
4. **Schema-Only / Unused Columns & Tables in Live Code:**
   - `audit_logs`: Table exists, never written/read by `apps/api/src`.
   - `store_settings`: Seeded and counted in `system.repository.ts`, no CRUD API.
   - `order_items.cogs_amount`: Nullable `DECIMAL(18,2)` exists, never populated or queried.
   - `PaymentMethod.VIETQR` & `BANK_TRANSFER`: Enum values exist, no gateway logic implemented.

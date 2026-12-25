-- ============================================================================
-- Migration: Add Missing Performance & Lookup Indexes
-- ============================================================================

-- 1. orders: lookup by customer_phone (order tracking) & range scan by created_at (admin 7-day revenue)
CREATE INDEX `idx_orders_customer_phone` ON `orders`(`customer_phone`);
CREATE INDEX `idx_orders_created_at` ON `orders`(`created_at`);

-- 2. flash_sale_items: reverse lookup & FK index on product_id
CREATE INDEX `idx_flash_sale_items_product` ON `flash_sale_items`(`product_id`);

-- 3. inventory_logs: lookup by reference (order/return) & actor (staff audit)
CREATE INDEX `idx_inventory_logs_reference` ON `inventory_logs`(`reference_type`, `reference_id`);
CREATE INDEX `idx_inventory_logs_actor` ON `inventory_logs`(`actor_id`);

-- 4. products: FULLTEXT index for name & short_description search
CREATE FULLTEXT INDEX `idx_products_fulltext` ON `products`(`name`, `short_description`);

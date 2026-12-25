-- ============================================================================
-- Migration: Harden Schema Constraints, Foreign Keys & Normalization
-- ============================================================================

-- 1. Fix missing FK references to users on AI log tables
UPDATE `ai_assistant_logs`
SET `user_id` = NULL
WHERE `user_id` IS NOT NULL
  AND `user_id` NOT IN (SELECT `id` FROM `users`);

UPDATE `product_ai_chat_histories`
SET `user_id` = NULL
WHERE `user_id` IS NOT NULL
  AND `user_id` NOT IN (SELECT `id` FROM `users`);

ALTER TABLE `ai_assistant_logs`
  ADD CONSTRAINT `ai_assistant_logs_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX `idx_product_ai_chat_user` ON `product_ai_chat_histories`(`user_id`);

ALTER TABLE `product_ai_chat_histories`
  ADD CONSTRAINT `product_ai_chat_histories_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 2. Change dangerous ON DELETE CASCADE to ON DELETE RESTRICT on financial/audit ledgers
ALTER TABLE `inventory_logs` DROP FOREIGN KEY `inventory_logs_product_id_fkey`;
ALTER TABLE `inventory_logs`
  ADD CONSTRAINT `inventory_logs_product_id_fkey`
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `return_requests` DROP FOREIGN KEY `return_requests_order_id_fkey`;
ALTER TABLE `return_requests`
  ADD CONSTRAINT `return_requests_order_id_fkey`
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `return_requests` DROP FOREIGN KEY `return_requests_user_id_fkey`;
ALTER TABLE `return_requests`
  ADD CONSTRAINT `return_requests_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- 3. Add orders.coupon_id FK while preserving orders.coupon_code as display snapshot
ALTER TABLE `orders`
  ADD COLUMN `coupon_id` INTEGER UNSIGNED NULL AFTER `order_status`;

UPDATE `orders` o
JOIN `coupons` c ON o.`coupon_code` = c.`code`
SET o.`coupon_id` = c.`id`
WHERE o.`coupon_code` IS NOT NULL;

CREATE INDEX `idx_orders_coupon` ON `orders`(`coupon_id`);

ALTER TABLE `orders`
  ADD CONSTRAINT `orders_coupon_id_fkey`
  FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 4. Guard categories against self-parenting
-- Note: MySQL 8 forbids CHECK constraints on FK columns with referential actions (Error 3823),
-- so we enforce self-parenting at DB level via BEFORE INSERT / BEFORE UPDATE triggers.
UPDATE `categories` SET `parent_id` = NULL WHERE `parent_id` = `id`;

CREATE TRIGGER `trg_categories_no_self_parent_ins`
BEFORE INSERT ON `categories`
FOR EACH ROW
BEGIN
  IF NEW.`parent_id` IS NOT NULL AND NEW.`parent_id` = NEW.`id` THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chk_categories_no_self_parent: category cannot be its own parent';
  END IF;
END;

CREATE TRIGGER `trg_categories_no_self_parent_upd`
BEFORE UPDATE ON `categories`
FOR EACH ROW
BEGIN
  IF NEW.`parent_id` IS NOT NULL AND NEW.`parent_id` = NEW.`id` THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chk_categories_no_self_parent: category cannot be its own parent';
  END IF;
END;

-- 5. Remove redundant return_items.product_id (derive via order_items join)
ALTER TABLE `return_items` DROP FOREIGN KEY `return_items_product_id_fkey`;
DROP INDEX `idx_return_items_product` ON `return_items`;
ALTER TABLE `return_items` DROP COLUMN `product_id`;

-- 6. Remove OUT_OF_STOCK from ProductStatus enum (keep ACTIVE, INACTIVE, DRAFT)
UPDATE `products` SET `status` = 'ACTIVE' WHERE `status` = 'OUT_OF_STOCK';

ALTER TABLE `products`
  MODIFY COLUMN `status` ENUM('ACTIVE', 'INACTIVE', 'DRAFT') NOT NULL DEFAULT 'ACTIVE';

-- 7. Enforce at most one default address per user via STORED generated column
UPDATE `customer_addresses` ca
JOIN (
  SELECT `user_id`, MAX(`id`) AS keep_id
  FROM `customer_addresses`
  WHERE `is_default` = 1
  GROUP BY `user_id`
  HAVING COUNT(*) > 1
) dup ON ca.`user_id` = dup.`user_id` AND ca.`id` <> dup.`keep_id`
SET ca.`is_default` = 0
WHERE ca.`is_default` = 1;

ALTER TABLE `customer_addresses`
  ADD COLUMN `default_user_id` INTEGER UNSIGNED GENERATED ALWAYS AS (IF(`is_default` = 1, `user_id`, NULL)) VIRTUAL,
  ADD UNIQUE INDEX `uq_default_address_per_user` (`default_user_id`);

-- 8. Business integrity CHECK constraints & UNSIGNED stock_quantity
UPDATE `products` SET `stock_quantity` = 0 WHERE `stock_quantity` < 0;
UPDATE `products` SET `sale_price` = NULL WHERE `sale_price` IS NOT NULL AND (`sale_price` < 0 OR `sale_price` > `price`);

ALTER TABLE `products`
  MODIFY COLUMN `stock_quantity` INTEGER UNSIGNED NOT NULL DEFAULT 0,
  ADD CONSTRAINT `chk_products_stock_non_negative` CHECK (`stock_quantity` >= 0),
  ADD CONSTRAINT `chk_products_price_valid` CHECK (`price` >= 0 AND (`sale_price` IS NULL OR (`sale_price` >= 0 AND `sale_price` <= `price`)));

ALTER TABLE `reviews`
  ADD CONSTRAINT `chk_reviews_rating_range` CHECK (`rating` BETWEEN 1 AND 5);

DELETE FROM `carts`
WHERE (`user_id` IS NULL AND `guest_session_id` IS NULL)
   OR (`user_id` IS NOT NULL AND `guest_session_id` IS NOT NULL);

-- Note: MySQL 8 forbids CHECK constraints on carts.user_id (FK with ON DELETE CASCADE, Error 3823),
-- so we enforce exact single-owner invariant at DB level via BEFORE INSERT / BEFORE UPDATE triggers.
CREATE TRIGGER `trg_carts_single_owner_ins`
BEFORE INSERT ON `carts`
FOR EACH ROW
BEGIN
  IF (NEW.`user_id` IS NOT NULL) = (NEW.`guest_session_id` IS NOT NULL) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chk_carts_single_owner: cart must have exactly one of user_id or guest_session_id';
  END IF;
END;

CREATE TRIGGER `trg_carts_single_owner_upd`
BEFORE UPDATE ON `carts`
FOR EACH ROW
BEGIN
  IF (NEW.`user_id` IS NOT NULL) = (NEW.`guest_session_id` IS NOT NULL) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'chk_carts_single_owner: cart must have exactly one of user_id or guest_session_id';
  END IF;
END;

ALTER TABLE `cart_items`
  ADD CONSTRAINT `chk_cart_items_quantity_positive` CHECK (`quantity` > 0);

ALTER TABLE `order_items`
  ADD CONSTRAINT `chk_order_items_quantity_positive` CHECK (`quantity` > 0);

ALTER TABLE `flash_sales`
  ADD CONSTRAINT `chk_flash_sales_time_valid` CHECK (`end_time` > `start_time`);

ALTER TABLE `flash_sale_items`
  ADD CONSTRAINT `chk_flash_sale_items_quota_valid` CHECK (`quantity_limit` > 0 AND `quantity_sold` >= 0 AND `quantity_sold` <= `quantity_limit`);

ALTER TABLE `coupons`
  ADD CONSTRAINT `chk_coupons_usage_valid` CHECK (`usage_count` >= 0 AND (`usage_limit` IS NULL OR `usage_count` <= `usage_limit`));

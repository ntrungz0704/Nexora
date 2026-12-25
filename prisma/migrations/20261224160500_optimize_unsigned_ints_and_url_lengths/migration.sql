-- ============================================================================
-- Migration: Optimize Non-Negative Counters to INT UNSIGNED & URL Columns to VARCHAR(1000)
-- ============================================================================

-- 1. Sanitize any negative values before switching to UNSIGNED
UPDATE `posts` SET `views` = 0 WHERE `views` < 0;
UPDATE `ai_assistant_logs` SET `tokens_used` = 0 WHERE `tokens_used` < 0;
UPDATE `ai_assistant_logs` SET `latency_ms` = 0 WHERE `latency_ms` < 0;

-- 2. Upgrade non-negative quantity/count/metric columns to INTEGER UNSIGNED
-- (Note: products.stock_quantity is already INTEGER UNSIGNED from migration 20261224153000)
ALTER TABLE `cart_items`
  MODIFY COLUMN `quantity` INTEGER UNSIGNED NOT NULL DEFAULT 1;

ALTER TABLE `order_items`
  MODIFY COLUMN `quantity` INTEGER UNSIGNED NOT NULL DEFAULT 1,
  MODIFY COLUMN `thumbnail_url` VARCHAR(1000) NULL;

ALTER TABLE `flash_sale_items`
  MODIFY COLUMN `quantity_limit` INTEGER UNSIGNED NOT NULL DEFAULT 10,
  MODIFY COLUMN `quantity_sold` INTEGER UNSIGNED NOT NULL DEFAULT 0;

ALTER TABLE `coupons`
  MODIFY COLUMN `usage_limit` INTEGER UNSIGNED NULL,
  MODIFY COLUMN `usage_count` INTEGER UNSIGNED NOT NULL DEFAULT 0;

ALTER TABLE `posts`
  MODIFY COLUMN `views` INTEGER UNSIGNED NOT NULL DEFAULT 0;

ALTER TABLE `ai_assistant_logs`
  MODIFY COLUMN `tokens_used` INTEGER UNSIGNED NULL,
  MODIFY COLUMN `latency_ms` INTEGER UNSIGNED NULL;

-- 3. Expand URL columns from VARCHAR(255) to VARCHAR(1000) for signed CDN/S3/R2 URLs
ALTER TABLE `users`
  MODIFY COLUMN `avatar_url` VARCHAR(1000) NULL;

ALTER TABLE `products`
  MODIFY COLUMN `thumbnail_url` VARCHAR(1000) NULL;

ALTER TABLE `product_images`
  MODIFY COLUMN `image_url` VARCHAR(1000) NOT NULL;

ALTER TABLE `banners`
  MODIFY COLUMN `image_url` VARCHAR(1000) NOT NULL;

ALTER TABLE `notifications`
  MODIFY COLUMN `link_url` VARCHAR(1000) NULL;

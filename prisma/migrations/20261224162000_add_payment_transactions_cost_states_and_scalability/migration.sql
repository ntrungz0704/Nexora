-- ============================================================================
-- Migration: Add Payment Transactions, Partial Refund Support, Product Cost States,
-- Log Retention Indexes, and Indexed Generated Spec Columns
-- ============================================================================

-- 1. Partial refund support on orders
ALTER TABLE `orders`
  MODIFY COLUMN `payment_status` ENUM('PENDING', 'PAID', 'FAILED', 'PARTIALLY_REFUNDED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN `refunded_total` DECIMAL(18, 2) NOT NULL DEFAULT 0 AFTER `total_amount`,
  ADD CONSTRAINT `chk_orders_refunded_total_valid` CHECK (`refunded_total` >= 0 AND `refunded_total` <= `total_amount`);

-- 2. Payment & Refund Transaction Ledger (payment_transactions)
CREATE TABLE `payment_transactions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` BIGINT UNSIGNED NOT NULL,
  `return_request_id` INTEGER UNSIGNED NULL,
  `transaction_type` ENUM('PAYMENT', 'REFUND') NOT NULL,
  `payment_method` ENUM('COD', 'VNPAY', 'VIETQR', 'BANK_TRANSFER') NOT NULL,
  `status` ENUM('PENDING', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'PENDING',
  `amount` DECIMAL(18, 2) NOT NULL,
  `gateway_transaction_no` VARCHAR(100) NULL,
  `gateway_response_code` VARCHAR(20) NULL,
  `idempotency_key` VARCHAR(100) NULL,
  `raw_payload` JSON NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  UNIQUE INDEX `payment_transactions_idempotency_key_key`(`idempotency_key`),
  INDEX `idx_payment_tx_order_time`(`order_id`, `created_at`),
  INDEX `idx_payment_tx_return`(`return_request_id`),
  INDEX `idx_payment_tx_gateway_no`(`gateway_transaction_no`),
  CONSTRAINT `chk_payment_tx_amount_positive` CHECK (`amount` > 0),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `payment_transactions`
  ADD CONSTRAINT `payment_transactions_order_id_fkey`
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `payment_transactions`
  ADD CONSTRAINT `payment_transactions_return_request_id_fkey`
  FOREIGN KEY (`return_request_id`) REFERENCES `return_requests`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Product Moving-Average Cost State for SellerMargin COGS snapshots
CREATE TABLE `product_cost_states` (
  `product_id` INTEGER UNSIGNED NOT NULL,
  `moving_avg_cost` DECIMAL(18, 2) NOT NULL DEFAULT 0,
  `inventory_value` DECIMAL(18, 2) NOT NULL DEFAULT 0,
  `last_unit_cost` DECIMAL(18, 2) NULL,
  `updated_at` DATETIME(3) NOT NULL,

  CONSTRAINT `chk_product_cost_states_non_negative` CHECK (
    `moving_avg_cost` >= 0
    AND `inventory_value` >= 0
    AND (`last_unit_cost` IS NULL OR `last_unit_cost` >= 0)
  ),
  PRIMARY KEY (`product_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `product_cost_states`
  ADD CONSTRAINT `product_cost_states_product_id_fkey`
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- 4. Log retention / TTL range-scan indexes on created_at
CREATE INDEX `idx_inventory_logs_created_at` ON `inventory_logs`(`created_at`);
CREATE INDEX `idx_notifications_created_at` ON `notifications`(`created_at`);
CREATE INDEX `idx_product_ai_chat_created_at` ON `product_ai_chat_histories`(`created_at`);

-- 5. Indexed VIRTUAL generated columns on products.specs for high-scale SQL filtering
ALTER TABLE `products`
  ADD COLUMN `spec_cpu` VARCHAR(100) GENERATED ALWAYS AS (LEFT(JSON_UNQUOTE(JSON_EXTRACT(`specs`, '$.cpu')), 100)) VIRTUAL,
  ADD COLUMN `spec_gpu` VARCHAR(100) GENERATED ALWAYS AS (LEFT(JSON_UNQUOTE(JSON_EXTRACT(`specs`, '$.gpu')), 100)) VIRTUAL,
  ADD COLUMN `spec_ram` VARCHAR(50) GENERATED ALWAYS AS (LEFT(JSON_UNQUOTE(JSON_EXTRACT(`specs`, '$.ram')), 50)) VIRTUAL,
  ADD COLUMN `spec_socket` VARCHAR(50) GENERATED ALWAYS AS (LEFT(JSON_UNQUOTE(JSON_EXTRACT(`specs`, '$.socket')), 50)) VIRTUAL,
  ADD INDEX `idx_products_spec_cpu` (`spec_cpu`),
  ADD INDEX `idx_products_spec_gpu` (`spec_gpu`),
  ADD INDEX `idx_products_spec_ram` (`spec_ram`),
  ADD INDEX `idx_products_spec_socket` (`spec_socket`);

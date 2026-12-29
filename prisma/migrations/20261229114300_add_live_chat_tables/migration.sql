-- CreateTable: chat_conversations (WP-LC-02 / WP-LC-03)
CREATE TABLE IF NOT EXISTS `chat_conversations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `conversation_code` VARCHAR(40) NOT NULL,
  `customer_id` INT UNSIGNED NULL,
  `guest_session_hash` VARCHAR(64) NULL,
  `status` ENUM('OPEN', 'ASSIGNED', 'PENDING', 'RESOLVED', 'CLOSED') NOT NULL DEFAULT 'OPEN',
  `assigned_staff_id` INT UNSIGNED NULL,
  `last_message_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `closed_at` DATETIME(3) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,

  UNIQUE INDEX `chat_conversations_conversation_code_key`(`conversation_code`),
  INDEX `idx_chat_conv_customer_time`(`customer_id`, `last_message_at`),
  INDEX `idx_chat_conv_guest_time`(`guest_session_hash`, `last_message_at`),
  INDEX `idx_chat_conv_status_time`(`status`, `last_message_at`),
  INDEX `idx_chat_conv_staff_status`(`assigned_staff_id`, `status`),
  PRIMARY KEY (`id`),
  CONSTRAINT `chat_conversations_customer_id_fkey`
    FOREIGN KEY (`customer_id`) REFERENCES `users`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chat_conversations_assigned_staff_id_fkey`
    FOREIGN KEY (`assigned_staff_id`) REFERENCES `users`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: chat_messages (WP-LC-02 / WP-LC-03)
CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `conversation_id` INT UNSIGNED NOT NULL,
  `sender_type` ENUM('CUSTOMER', 'GUEST', 'STAFF', 'SYSTEM') NOT NULL,
  `sender_id` INT UNSIGNED NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX `idx_chat_msg_conv_time`(`conversation_id`, `created_at`),
  PRIMARY KEY (`id`),
  CONSTRAINT `chat_messages_conversation_id_fkey`
    FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

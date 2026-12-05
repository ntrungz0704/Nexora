# 08 — DATABASE MODEL DICTIONARY

- **Totals:** `26` Prisma models, `11` enums, `34` `@relation` definitions, `27` physical MySQL tables (`26` models + `_prisma_migrations`), `8` migrations.

| #   | Model                  | Table                       | Fields |
| --- | ---------------------- | --------------------------- | ------ |
| 1   | `User`                 | `users`                     | 22     |
| 2   | `CustomerAddress`      | `customer_addresses`        | 12     |
| 3   | `Brand`                | `brands`                    | 9      |
| 4   | `Category`             | `categories`                | 13     |
| 5   | `Product`              | `products`                  | 29     |
| 6   | `ProductImage`         | `product_images`            | 7      |
| 7   | `Banner`               | `banners`                   | 9      |
| 8   | `Cart`                 | `carts`                     | 7      |
| 9   | `CartItem`             | `cart_items`                | 8      |
| 10  | `Wishlist`             | `wishlists`                 | 6      |
| 11  | `Review`               | `reviews`                   | 11     |
| 12  | `StoreSetting`         | `store_settings`            | 5      |
| 13  | `AuditLog`             | `audit_logs`                | 8      |
| 14  | `Order`                | `orders`                    | 30     |
| 15  | `OrderItem`            | `order_items`               | 15     |
| 16  | `Coupon`               | `coupons`                   | 14     |
| 17  | `FlashSale`            | `flash_sales`               | 8      |
| 18  | `FlashSaleItem`        | `flash_sale_items`          | 10     |
| 19  | `InventoryLog`         | `inventory_logs`            | 13     |
| 20  | `Post`                 | `posts`                     | 14     |
| 21  | `Notification`         | `notifications`             | 9      |
| 22  | `ReturnRequest`        | `return_requests`           | 18     |
| 23  | `ReturnItem`           | `return_items`              | 11     |
| 24  | `ReturnAuditLog`       | `return_audit_logs`         | 10     |
| 25  | `AiAssistantLog`       | `ai_assistant_logs`         | 11     |
| 26  | `ProductAiChatHistory` | `product_ai_chat_histories` | 8      |

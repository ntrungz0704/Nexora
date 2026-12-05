# 10 — FULL CURRENT PHYSICAL ERD

- Covers all `26` Prisma models mapped to `26` MySQL tables (plus `_prisma_migrations` = `27` physical tables).

```mermaid
erDiagram
  users ||--o{ customer_addresses : "user_id"
  users ||--o| carts : "user_id"
  users ||--o{ wishlists : "user_id"
  users ||--o{ orders : "user_id"
  users ||--o{ reviews : "user_id"
  users ||--o{ return_requests : "user_id / handled_by"
  users ||--o{ return_audit_logs : "actor_id"
  users ||--o{ notifications : "user_id"
  users ||--o{ posts : "author_id"
  users ||--o{ inventory_logs : "actor_id"
  users ||--o{ audit_logs : "user_id"
  users ||--o{ ai_assistant_logs : "user_id"
  users ||--o{ product_ai_chat_histories : "user_id"
  categories ||--o{ categories : "parent_id"
  categories ||--o{ products : "category_id"
  brands ||--o{ products : "brand_id"
  products ||--o{ product_images : "product_id"
  products ||--o{ cart_items : "product_id"
  products ||--o{ wishlists : "product_id"
  products ||--o{ order_items : "product_id"
  products ||--o{ flash_sale_items : "product_id"
  products ||--o{ inventory_logs : "product_id"
  products ||--o{ reviews : "product_id"
  products ||--o{ return_items : "product_id"
  products ||--o{ product_ai_chat_histories : "product_id"
  carts ||--o{ cart_items : "cart_id"
  orders ||--o{ order_items : "order_id"
  orders ||--o{ return_requests : "order_id"
  order_items ||--o{ return_items : "order_item_id"
  flash_sales ||--o{ flash_sale_items : "flash_sale_id"
  return_requests ||--o{ return_items : "return_request_id"
  return_requests ||--o{ return_audit_logs : "return_request_id"
  banners { int id }
  coupons { int id }
  store_settings { int id }
```

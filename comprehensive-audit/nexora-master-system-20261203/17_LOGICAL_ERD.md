# 17 — LOGICAL ERD

```mermaid
erDiagram
  USER ||--o{ CUSTOMER_ADDRESS : owns
  USER ||--o| CART : owns
  USER ||--o{ ORDER : places
  USER ||--o{ REVIEW : writes
  USER ||--o{ WISHLIST : saves
  USER ||--o{ RETURN_REQUEST : submits

  CATEGORY ||--o{ CATEGORY : parent
  CATEGORY ||--o{ PRODUCT : contains
  BRAND ||--o{ PRODUCT : manufactures
  PRODUCT ||--o{ PRODUCT_IMAGE : has
  PRODUCT ||--o{ INVENTORY_LOG : tracks
  PRODUCT ||--o{ CART_ITEM : referenced_by
  PRODUCT ||--o{ ORDER_ITEM : referenced_by

  CART ||--o{ CART_ITEM : holds
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ RETURN_REQUEST : triggers
  RETURN_REQUEST ||--o{ RETURN_ITEM : lists
  RETURN_REQUEST ||--o{ RETURN_AUDIT_LOG : records
  FLASH_SALE ||--o{ FLASH_SALE_ITEM : schedules
```

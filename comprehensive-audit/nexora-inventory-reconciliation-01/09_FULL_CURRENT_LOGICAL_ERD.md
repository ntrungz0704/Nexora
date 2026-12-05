# 09 — FULL CURRENT LOGICAL ERD

```mermaid
erDiagram
  USER ||--o{ CUSTOMER_ADDRESS : owns
  USER ||--o| CART : has
  USER ||--o{ WISHLIST : saves
  USER ||--o{ ORDER : places
  USER ||--o{ REVIEW : writes
  USER ||--o{ RETURN_REQUEST : requests
  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ POST : authors
  USER ||--o{ INVENTORY_LOG : records
  USER ||--o{ AUDIT_LOG : records
  USER ||--o{ AI_ASSISTANT_LOG : queries
  CATEGORY ||--o{ CATEGORY : parent_of
  CATEGORY ||--o{ PRODUCT : classifies
  BRAND ||--o{ PRODUCT : brands
  PRODUCT ||--o{ PRODUCT_IMAGE : displays
  PRODUCT ||--o{ CART_ITEM : in_cart
  PRODUCT ||--o{ WISHLIST : in_wishlist
  PRODUCT ||--o{ ORDER_ITEM : ordered_in
  PRODUCT ||--o{ FLASH_SALE_ITEM : discounted_in
  PRODUCT ||--o{ INVENTORY_LOG : tracks
  PRODUCT ||--o{ REVIEW : reviewed_in
  PRODUCT ||--o{ RETURN_ITEM : returned_in
  PRODUCT ||--o{ PRODUCT_AI_CHAT_HISTORY : discussed_in
  CART ||--o{ CART_ITEM : contains
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ RETURN_REQUEST : has
  ORDER_ITEM ||--o{ RETURN_ITEM : referenced_by
  FLASH_SALE ||--o{ FLASH_SALE_ITEM : contains
  RETURN_REQUEST ||--o{ RETURN_ITEM : contains
  RETURN_REQUEST ||--o{ RETURN_AUDIT_LOG : audits
  STORE_SETTING { string key }
```

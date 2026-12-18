# 05 — LOGICAL ERD (RECONCILED WITH `prisma/schema.prisma`)

> **Source of Truth:** `prisma/schema.prisma` (26 models, 11 enums). No unimplemented entities (`Supplier`, `PurchaseOrder`, `GoodsReceipt`, `SellerMargin` tables) are fabricated in this diagram.

---

## 1. Logical Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ CustomerAddress : "has"
    User ||--o| Cart : "owns"
    User ||--o{ Wishlist : "saves"
    User ||--o{ Review : "writes"
    User ||--o{ Order : "places"
    User ||--o{ Notification : "receives"
    User ||--o{ Post : "authors"
    User ||--o{ InventoryLog : "records"
    User ||--o{ AuditLog : "performs (schema-only)"
    User ||--o{ ReturnRequest : "submits"
    User ||--o{ ReturnRequest : "handles"
    User ||--o{ ReturnAuditLog : "audits"

    Category ||--o{ Category : "parent-child"
    Category ||--o{ Product : "classifies"
    Brand ||--o{ Product : "brands"

    Product ||--o{ ProductImage : "has gallery"
    Product ||--o{ CartItem : "in cart"
    Product ||--o{ Wishlist : "wishlisted in"
    Product ||--o{ Review : "reviewed in"
    Product ||--o{ OrderItem : "ordered as"
    Product ||--o{ ReturnItem : "returned in"
    Product ||--o{ InventoryLog : "stock tracked by"
    Product ||--o{ FlashSaleItem : "discounted in"
    Product ||--o{ ProductAiChatHistory : "asked about in"

    Cart ||--o{ CartItem : "contains"
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ ReturnRequest : "has"
    OrderItem ||--o{ ReturnItem : "referenced by"

    FlashSale ||--o{ FlashSaleItem : "includes"
    ReturnRequest ||--o{ ReturnItem : "lists"
    ReturnRequest ||--o{ ReturnAuditLog : "tracks state"
```

*(Standalone operational/AI/CMS entities without FK relations: `Banner`, `Coupon`, `StoreSetting`, `AiAssistantLog`.)*

---

## 2. Major Business Entities & Responsibilities

1. **Identity & Customer Domain (`User`, `CustomerAddress`, `Notification`):** Stores customer/staff/admin accounts (`UserRole`), multi-address shipping books with single default enforcement, and user notifications.
2. **Catalog & Merchandising (`Category`, `Brand`, `Product`, `ProductImage`, `Banner`, `Post`):** Hierarchical categories, brands, hardware products with JSON `specs` and `DECIMAL(18,2)` pricing, image galleries, storefront banners, and tech news posts.
3. **Engagement (`Cart`, `CartItem`, `Wishlist`, `Review`):** Guest (`guestSessionId`) and authenticated carts, wishlists, and verified-purchase (`DELIVERED`) product reviews (1 per user/product).
4. **Orders, Inventory & Returns (`Order`, `OrderItem`, `InventoryLog`, `ReturnRequest`, `ReturnItem`, `ReturnAuditLog`):** Immutable order snapshots (`productName`, `productSku`, `unitPrice`, `discountAmount`), atomic stock movement ledger (`SALE`, `RETURN`, `IMPORT`, `EXPORT`, `ADJUSTMENT`), and 7-day RMA workflow with state audit trail.
5. **Promotions (`Coupon`, `FlashSale`, `FlashSaleItem`):** Discount codes (`PERCENTAGE` / `FIXED`) and time-boxed flash sale campaigns.
6. **AI & System (`AiAssistantLog`, `ProductAiChatHistory`, `StoreSetting`, `AuditLog`):** Survey/chatbot logs and product Q&A history. (`StoreSetting` is seed-only; `AuditLog` is currently unused at runtime.)

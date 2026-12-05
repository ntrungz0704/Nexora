# 09 — USE CASE DIAGRAMS (AS-IS VS PROPOSED)

```mermaid
flowchart LR
  Guest((Guest)) --> UC1([Browse & Search Catalog])
  Guest --> UC2([PC Builder & Compare])
  Guest --> UC3([Guest Cart & Checkout])
  Guest --> UC4([Order Tracking & Auth])

  Cust((Customer)) --> UC5([Profile, Addresses & Wishlist])
  Cust --> UC6([Verified Purchase Reviews])
  Cust --> UC7([Order Cancel & Return Request])

  Admin((Admin)) --> UC8([Catalog, Orders & Inventory CRUD])
  Admin --> UC9([Return Approval & State Machine])
  Admin --> UC10([Marketing, Users & Moderation])
```

- **Comparison with Owner Diagrams:** Customer diagram matches `main` (`867da3bd`). Admin diagram had `Quản lý đổi trả` marked `[CHƯA CÓ TAB UI]`, which is now **implemented** (`AdminReturnsTab.tsx`). Future modules (`NCC/PO/GRN`, `SellerMargin`, `39 STAFF permissions`) remain unimplemented as drawn.

# 04 — USE CASE ANALYSIS & RECONCILIATION

## 1. Verified Actors

Per `prisma/schema.prisma` (`UserRole`), `packages/config/src/index.ts`, and `apps/api/src/modules/auth/auth.middleware.ts`:

| Actor        | Type                                                  | Description & Responsibilities                                                                                                                                                             | Permissions                                                                                                                                                                        | Restricted Operations                                                                                                                                | Related Modules                                                      |
| :----------- | :---------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| **GUEST**    | Unauthenticated visitor (not an account role)         | Browses public catalog, compares products, builds PC configs, uses AI tools, manages guest cart, places guest orders, tracks guest orders.                                                 | Public read endpoints (`/catalog/*`, `/marketing/*`), `/ai/*`, `/cart/*` (via `x-guest-session-id`), `POST /orders`, `GET /orders/track`, `GET /orders/detail/:code` (masked PII). | Profile, Wishlist, Reviews, Customer Returns, Order Cancellation, `/admin/*`.                                                                        | `catalog`, `cart`, `order`, `ai`, `marketing`                        |
| **CUSTOMER** | Authenticated buyer (`UserRole.CUSTOMER`)             | Full shopping lifecycle, profile/address management, wishlist, verified-purchase reviews, order cancellation, 7-day return requests (RMA).                                                 | All Guest permissions + `/profile/*`, `/wishlist/*`, `/orders/my-orders`, `/orders/:code/cancel`, `/catalog/products/:id/reviews` (if `DELIVERED`).                                | `/admin/*` endpoints (`403 FORBIDDEN`).                                                                                                              | `auth`, `profile`, `wishlist`, `cart`, `order`, `payment`, `catalog` |
| **STAFF**    | Internal store operations employee (`UserRole.STAFF`) | Intended for catalog, inventory, order, and return operations. **Governance Note:** Per `FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md`, dedicated STAFF UI/workflows are deferred to Future Scope. | In `apps/api`: allowed on `/admin/*` EXCEPT `/admin/users/:id/toggle` and `/admin/users/:id/role`. In `apps/web`: `AdminReturnsTab` restricts STAFF to read-only.                  | User role/status management (`403 FORBIDDEN`), return state transitions in UI. Missing: fine-grained 39-permission RBAC matrix, PO/GRN/SellerMargin. | `admin` (shared backoffice)                                          |
| **ADMIN**    | System & store administrator (`UserRole.ADMIN`)       | Full backoffice operations, user role/status management, review moderation, return approvals, flash sales, coupons, posts, banners.                                                        | All `STAFF` permissions + `PATCH /admin/users/:id/toggle`, `PATCH /admin/users/:id/role`, return status transitions in `AdminReturnsTab`.                                          | Cannot toggle/change `id === 1`, self, or other `ADMIN` users. Missing: `SellerMargin`, `AuditLog` UI, `StoreSetting` API, `PO/GRN`.                 | `admin`, `system`                                                    |

---

## 2. Reconciliation with Uploaded Use Case Diagrams

- **Customer Use Case Diagram (`Use Case Nexora Customer`):**
  - _Verified Implemented:_ Register, Login, Reset Password (confirm), Search/Filter/Sort Products, View Product Detail/List, News, Policies, Cart CRUD, Place Order, Apply Coupon (at Checkout), AI Q&A/Survey, PC Builder, Track Order (BE works, UI hardcoded), Profile, Addresses, Order History, Cancel Order (`PENDING`/`CONFIRMED`), Wishlist, Verified Reviews, Notifications, Return Request (RMA), Logout.
  - _Partial / Static / Gap:_ Forgot Password UI (`ForgotPasswordPage` never calls `/auth/forgot-password`), Compare Products (FE uses local `personaScoring`, `/ai/compare` unused), Trade-In (`TradeInPage` is static client formula), Warranty Lookup (static `PolicyPage` only), Live Human Chat (`chat?????` in diagram — only AI Chatbot exists, no human live chat).
- **Staff & Admin Use Case Diagrams (`Staff Use Case Diagram`, `Admin Use Case Diagram`):**
  - Diagrams explicitly mark `[CODE CHƯA LÀM]` on: Financial KPI date/profit filters, Flash Sale negative-margin warning & opt-in, MWAC cost price view, 39-permission STAFF RBAC matrix, multi-line stocktake, Suppliers, Purchase Orders (PO), Goods Receipts (GRN), variable order costs, VAT invoice / delivery slip printing, refund voucher workflow, PII masking on Staff Customer UI, SellerMargin 6 tabs, CSV/XLSX export, `store_settings` DB wiring, runtime `audit_logs` writes.
  - _Additional Code Gap Found:_ `/admin/returns` route is missing in `AppRoutes.tsx` (even though `AdminReturnsTab.tsx` is implemented).

---

## 3. Core Use Case Specifications

### UC-01: Guest-to-Customer Cart Merge & Checkout

1. **ID:** `UC-01` | **Name:** Đồng bộ giỏ hàng & Đặt hàng (Cart Merge & Checkout)
2. **Primary Actor:** `CUSTOMER` (also `GUEST` for checkout) | **Supporting:** `VNPay` (BE only)
3. **Description:** Merges guest cart items into authenticated user cart on login/register/visit, validates stock and optional coupon, and atomically creates an order with `InventoryLog`.
4. **Preconditions:** Products are `ACTIVE`, category `isActive`, brand active/null, `stockQuantity >= quantity`.
5. **Trigger:** User clicks "Đăng nhập" (with `guestSessionId`) or submits Checkout form.
6. **Main Success Scenario:**
   1. `POST /api/v1/cart/merge` locks guest cart, user cart, and products (`FOR UPDATE`/`FOR SHARE`), sums quantities capped at `stockQuantity`, skips inactive/OOS items, deletes guest cart.
   2. User submits shipping info, payment method, and optional coupon on `CheckoutPage`.
   3. `POST /api/v1/orders` validates input (`CreateOrderInputSchema`), computes shipping (`0` if `subtotal >= 500,000` else `30,000`), applies valid coupon, atomically decrements `stockQuantity` (sorted by `productId`, max 3 deadlock retries), creates `Order` + `OrderItem`s + `InventoryLog` (`SALE`), clears ordered cart items.
7. **Alternative Flows:** Guest checkout submits `items` directly without cart merge; valid `VNPAY` backend flow via `POST /payment/vnpay/create-url` & `GET /payment/vnpay/callback` (currently bypassed by FE `CheckoutPage`).
8. **Exception Flows:** Insufficient stock -> `409`/`400` rollback; invalid/expired coupon -> ignored in `OrderService`.
9. **Postconditions:** `Order` persisted (`PENDING`), `stockQuantity` decremented, `InventoryLog` created.
10. **Business Rules:** Single-vendor order; no negative stock; `FlashSaleItem` price not yet applied in `OrderService`.
11. **Related Entities:** `Cart`, `CartItem`, `Product`, `Coupon`, `Order`, `OrderItem`, `InventoryLog`.
12. **Related Endpoints:** `POST /cart/merge`, `POST /orders`, `POST /marketing/coupons/validate`, `POST /payment/vnpay/create-url`.
13. **Status:** **Implemented** (Cart Merge & COD Checkout); **Partial** (VNPay FE integration & Flash Sale pricing).

### UC-02: PC Builder & Hardware Compatibility Check

1. **ID:** `UC-02` | **Name:** Xây dựng cấu hình PC & Kiểm tra tương thích
2. **Primary Actor:** `GUEST` / `CUSTOMER`
3. **Description:** Selects components across 12 hardware slots, checks 9 compatibility rules, estimates PSU wattage, and adds buyable parts to cart.
4. **Preconditions:** Catalog has active hardware products with `specs` JSON.
5. **Trigger:** User opens `/pc-builder` or `/build-pc`.
6. **Main Success Scenario:** User picks mode (`build_full`/`upgrade`/`prebuilt`), selects parts per slot, `pcBuilderCompatibility.ts` runs 9 rules (CPU-Mainboard socket, RAM-Mainboard DDR, CPU-RAM, Cooler-CPU socket, VGA-Case length, Mainboard-Case form factor, Cooler-Case clearance, PSU-Case length, PSU wattage), user clicks "Thêm tất cả vào giỏ" (`POST /cart/items` sequentially).
7. **Alternative Flows:** User toggles "Đã có linh kiện" (`isOwned`) — _Limitation:_ excluded from compatibility checks.
8. **Exception Flows:** Incompatible pair displays warning banner; OOS items skipped from cart add.
9. **Postconditions:** Config saved in `localStorage` (`nexora_pc_config`); buyable items added to cart.
10. **Business Rules:** Deterministic client-side rule engine.
11. **Related Entities:** `Product`, `Category`, `Cart`, `CartItem`.
12. **Related Endpoints:** `GET /catalog/products`, `POST /cart/items`.
13. **Status:** **Implemented**.

### UC-03: AI Hardware Advisory & Comparison

1. **ID:** `UC-03` | **Name:** Tư vấn cấu hình AI & So sánh sản phẩm
2. **Primary Actor:** `GUEST` / `CUSTOMER` | **Supporting:** Google Gemini 1.5 Flash (optional)
3. **Description:** Assists buyers via Floating Chatbot, 5-Step AI Survey, Product Q&A, and Category-Locked Product Comparison.
4. **Main Success Scenario:**
   - Chatbot (`POST /ai/chatbot/query`): Matches policy intents -> DB keyword search -> Gemini fallback (4s timeout) -> static greeting.
   - Survey (`POST /ai/assistant/survey`): Deterministic 100-pt scoring (`nexora_scoring_v2`) returns `BEST_MATCH`, `BEST_VALUE`, `TOP_PERFORMANCE` and logs to `ai_assistant_logs`.
   - Product Chat (`POST /ai/product-chat`): Calls Gemini or keyword template, logs to `product_ai_chat_histories`.
   - Compare (`ComparePage.tsx`): Selects 2–4 same-category products, runs `rankComparedProducts` (`@nexora/shared`) client-side.
5. **Exception Flows:** Different categories in Compare -> Category Lock error; Gemini timeout/missing key -> deterministic fallback.
6. **Related Entities:** `Product`, `AiAssistantLog`, `ProductAiChatHistory`.
7. **Related Endpoints:** `POST /ai/chatbot/query`, `POST /ai/assistant/survey`, `POST /ai/compare` (unused by FE), `POST /ai/product-chat`.
8. **Status:** **Implemented** (Chatbot, Survey, Product Chat); **Partial** (Compare FE/BE disconnected; Admin AI is static).

### UC-04: Verified Purchase Product Review

1. **ID:** `UC-04` | **Name:** Đánh giá sản phẩm đã mua
2. **Primary Actor:** `CUSTOMER` (and `ADMIN`/`STAFF` for moderation)
3. **Description:** Allows customers who received a product (`DELIVERED`) to submit 1 rating/comment per product.
4. **Main Success Scenario:** `GET /catalog/products/:id/reviews/eligibility` verifies `DELIVERED` order item; `POST /catalog/products/:id/reviews` upserts review (`isVerifiedPurchase: true`) with `P2002` concurrency guard.
5. **Exception Flows:** No `DELIVERED` order -> `403 VERIFIED_PURCHASE_REQUIRED`.
6. **Related Entities:** `Review`, `Order`, `OrderItem`, `Product`.
7. **Related Endpoints:** `GET/POST /catalog/products/:id/reviews`, `PUT/DELETE /catalog/reviews/:id`, `PATCH /admin/reviews/:id/status`.
8. **Status:** **Implemented**.

### UC-05: Customer Return Request (RMA) & Admin Resolution

1. **ID:** `UC-05` | **Name:** Yêu cầu đổi trả hàng & Xử lý RMA
2. **Primary Actor:** `CUSTOMER` (create/view), `ADMIN` (transition), `STAFF` (read-only in UI)
3. **Description:** Customer submits return request within 7 days of `deliveredAt`; Admin processes state machine and optional resellable restock.
4. **Main Success Scenario:**
   1. `POST /profile/returns` validates `DELIVERED` order, `<= 7` days, remaining eligible qty, creates `ReturnRequest` (`PENDING`), `ReturnItem`s, `ReturnAuditLog`, `Notification`.
   2. `PATCH /admin/returns/:id/status` locks row `FOR UPDATE`, enforces `PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`, updates `isResellable`, increments `stockQuantity` + writes `InventoryLog` (`RETURN`) on `COMPLETED` if `isResellable`.
5. **Exception Flows:** >7 days or over-quantity -> `400`; invalid transition -> `400`; `REJECTED` without reason -> `400`.
6. **Related Entities:** `ReturnRequest`, `ReturnItem`, `ReturnAuditLog`, `Order`, `Product`, `InventoryLog`, `Notification`.
7. **Related Endpoints:** `GET/POST /profile/returns*`, `GET/PATCH /admin/returns*`.
8. **Status:** **Implemented (BE & Customer UI)**; **Partial (FE route `/admin/returns` missing in `AppRoutes.tsx`)**.

---

## 4. Reconstructed Use Case Diagrams

### 4.1 Overall Use Case Diagram

```mermaid
flowchart LR
    Guest["GUEST (Khách vãng lai)"]
    Customer["CUSTOMER (Khách hàng)"]
    Staff["STAFF (Nhân viên - Future Scope UI)"]
    Admin["ADMIN (Quản trị viên)"]

    Customer -->|extends| Guest

    subgraph Storefront["Phân hệ Mua sắm & Tư vấn"]
        UC_Catalog["Xem, Tìm kiếm, Lọc sản phẩm"]
        UC_PC["PC Builder (9 luật tương thích)"]
        UC_AI["AI Chatbot, Survey & So sánh"]
        UC_Cart["Giỏ hàng & Merge giỏ hàng"]
        UC_Checkout["Đặt hàng (COD / VNPay*)"]
        UC_Track["Tra cứu đơn hàng"]
        UC_Profile["Hồ sơ, Địa chỉ, Thông báo, Wishlist"]
        UC_Review["Đánh giá (Verified Purchase)"]
        UC_Return["Yêu cầu Đổi trả (7 ngày)"]
    end

    subgraph Backoffice["Phân hệ Vận hành & Quản trị"]
        UC_Dash["Dashboard Doanh thu (Cơ bản)"]
        UC_CRUD["QL Sản phẩm, Danh mục, Thương hiệu, Banner, Bài viết"]
        UC_Ord["Xử lý Đơn hàng & Tồn kho"]
        UC_Promo["QL Coupon & Flash Sale"]
        UC_Mod["Kiểm duyệt Đánh giá & Xử lý Đổi trả"]
        UC_RBAC["QL Người dùng & Phân quyền (ADMIN only)"]
        UC_Proposed["[PROPOSED] NCC, PO, GRN, MWAC, SellerMargin, AuditLog UI"]
    end

    Guest --> UC_Catalog & UC_PC & UC_AI & UC_Cart & UC_Checkout & UC_Track
    Customer --> UC_Profile & UC_Review & UC_Return
    Staff -.->|"Shared BE /admin/* (UI deferred)"| UC_Dash & UC_CRUD & UC_Ord & UC_Promo
    Admin --> UC_Dash & UC_CRUD & UC_Ord & UC_Promo & UC_Mod & UC_RBAC
    Admin -.-> UC_Proposed
```

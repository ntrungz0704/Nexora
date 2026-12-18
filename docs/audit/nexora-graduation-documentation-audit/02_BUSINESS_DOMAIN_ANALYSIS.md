# 02 — BUSINESS DOMAIN ANALYSIS

## 1. Actual Business Model

Nexora is a **Single-Vendor Hardware E-Commerce & Store Operations Platform** (`NEXORA_BUSINESS_MODEL = 'single-vendor'`).

- **Core Business:** One technology retail store selling Desktop PCs, Laptops, CPUs, GPUs, Motherboards, RAM, SSDs, PSUs, PC Cases, Cooling Systems, Monitors, Peripherals, and Accessories.
- **Explicitly Excluded:** Multi-vendor marketplace, external seller onboarding, seller commissions, seller wallets/payouts, multi-store order splitting, or online learning/LMS features (`TTO.SH`).
- **Account Roles (`UserRole` enum):** `CUSTOMER`, `STAFF`, `ADMIN`. (`GUEST` is an unauthenticated visitor; `SellerMargin` is a planned financial analytics module, not a role.)

---

## 2. Business Lifecycle Assessment (18 Processes)

| # | Business Process | Status | Evidence & Actual Behavior |
| :-: | :--- | :--- | :--- |
| 1 | **Customer Discovery** | **Implemented** | Storefront home, mega-menu, banners, featured/flash-sale sections, tech news, persona-based AI Assistant & Floating Chatbot. |
| 2 | **Product Browsing** | **Implemented** | Category hierarchy, brand listing, virtual category grouping, product detail pages with specs, gallery, and stock status (`isPurchasable`). |
| 3 | **Product Search & Filtering** | **Implemented** | Keyword search, category/brand/price/stock/promo filtering and sorting (`SearchPage.tsx`, `GET /catalog/products`). |
| 4 | **Product Comparison** | **Partial** | `ComparePage.tsx` supports 2–4 products with Category Lock (15 categories) & client-side `rankComparedProducts`. Backend `POST /ai/compare` exists separately and is unused by FE. |
| 5 | **PC Configuration (PC Builder)** | **Implemented** | `PcBuilderPage.tsx` + `pcBuilderCompatibility.ts`: 12 slots, 9 hardware compatibility rules, PSU wattage estimator, localStorage persistence, batch add-to-cart. |
| 6 | **Shopping Cart** | **Implemented** | Guest (`x-guest-session-id`) & Customer DB carts, stock validation, atomic guest-to-user merge on login/register/visit. |
| 7 | **Checkout** | **Implemented (with gaps)** | `POST /orders` supports guest & customer checkout, address input, coupon validation, shipping fee calculation (`0` >= 500k else `30k`), atomic stock deduction. **Gap:** Ignores Flash Sale price/sold & `Coupon.startsAt`. |
| 8 | **Payment** | **Partial** | COD works end-to-end. VNPay backend (`HMAC-SHA512` create-url + callback) is implemented, **but FE `CheckoutPage` never calls it** and marks `VNPAY` as paid falsely. `VIETQR`/`BANK_TRANSFER` have no backend gateway. |
| 9 | **Order Processing** | **Implemented (with gaps)** | Customer order history, guest lookup (PII masked), customer cancel (`PENDING`/`CONFIRMED` -> stock restore), Admin/Staff order status update. **Gap:** `OrderTrackingPage` UI hardcodes status/timeline; no strict general order state-machine transitions. |
| 10 | **Inventory Management** | **Partial** | Atomic `SALE` deduction on order, `RETURN` restoration on cancel/resellable RMA, manual `IMPORT`/`EXPORT` adjustment (`POST /admin/inventory/adjust`), `InventoryLog` ledger. **Gap:** No multi-line stocktake, no `inventory` sidebar link in Admin UI. |
| 11 | **Purchasing & Suppliers** | **Not Implemented** | No `Supplier`, `PurchaseOrder`, or `GoodsReceipt` (GRN) models, APIs, or UI. |
| 12 | **Shipping & Fulfillment** | **Partial** | `Order` stores `trackingNumber`, `carrierName`, `shippingFee`, `deliveredAt`; Admin can update status to `SHIPPING`/`DELIVERED`. **Gap:** No carrier API integration, no shipping label / VAT invoice printing. |
| 13 | **Product Reviews** | **Implemented** | Verified-purchase (`DELIVERED` order) gating, 1 review per `(userId, productId)`, rating breakdown, Admin/Staff moderation (`APPROVED`/`HIDDEN`/delete). |
| 14 | **Customer Support** | **Partial** | Floating AI Chatbot (policy intents + product search + Gemini fallback), Product AI Q&A, static Policy/Support pages (`localStorage` ticket form). No live human chat/ticketing backend. |
| 15 | **Returns & Warranty** | **Partial** | **Returns (RMA):** Implemented end-to-end in BE & Customer UI (7-day `DELIVERED` window, strict state machine, `ReturnAuditLog`, `isResellable` restock), but `/admin/returns` route is missing in `AppRoutes.tsx`. **Warranty:** Static `PolicyPage` only (no serial/warranty claim tracking). |
| 16 | **Internal Store Operations** | **Partial** | `AdminDashboardPage` covers Dashboard, Orders, Products, Categories, Brands, Inventory logs, Coupons, Flash Sales, Banners, Posts, Users, Reviews. **Gaps:** `STAFF` role has no dedicated UI (`FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md`); `Settings` tab is static; `audit_logs` unused. |
| 17 | **Financial Reporting** | **Partial** | `AdminDashboardPage` shows gross revenue KPI and 7-day daily revenue chart. No date-range filter, no CSV/XLSX export, no tax/VAT report. |
| 18 | **Profitability Analytics (SellerMargin)** | **Not Implemented** | `OrderItem.cogsAmount` is nullable and never populated; no MWAC/FIFO cost layers, no variable order costs, no SellerMargin UI/API. |

---

## 3. Core Verified Business Rules

1. **Public Catalog Eligibility:** A product is publicly visible/purchasable only if `product.status === 'ACTIVE'`, `category.isActive === true`, and (`brandId === null` or `brand.isActive === true`).
2. **Shipping Fee:** Free (`0 VND`) for `subtotal >= 500,000 VND`; otherwise `30,000 VND`.
3. **Coupon Policy:** `PERCENTAGE` coupons created/updated via Admin are capped at `<= 20%`.
4. **Atomic Stock Protection:** Order creation sorts items by `productId`, locks/decrements stock atomically (`stockQuantity >= quantity`), prevents negative stock, and writes `InventoryLog`.
5. **Verified Purchase Reviews:** Customers can only review a product they have received (`orderStatus === 'DELIVERED'`), limited to 1 review per `(userId, productId)`.
6. **Return Eligibility & Restock:** Customers can request returns only within **7 days** of `order.deliveredAt`, up to purchased quantity minus prior non-`REJECTED` return quantities. Only `ADMIN` can advance returns in UI (`PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`), and stock is restored only when `isResellable === true` on `COMPLETED`.
7. **VNPay Security Rule:** Order cannot move to `CONFIRMED`/`PROCESSING`/`SHIPPING`/`DELIVERED` if `paymentMethod === 'VNPAY'` and `paymentStatus !== 'PAID'`.
8. **RBAC Protection:** User `id === 1`, self-modification, and `ADMIN` targets cannot be toggled or role-changed; only `ADMIN` can manage user roles/status.

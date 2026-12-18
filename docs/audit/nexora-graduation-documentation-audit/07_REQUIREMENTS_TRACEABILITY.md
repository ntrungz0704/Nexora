# 07 — REQUIREMENTS CATALOG & TRACEABILITY MATRIX

## 1. Requirements Catalog

| ID | Category | Requirement Name | Stakeholder | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Functional | User Registration, Login & JWT Session | Guest / Customer / Staff / Admin | High | **Implemented** |
| **FR-02** | Functional | Password Reset via Email Token | Guest / Customer | High | **Partial** (BE works; FE `ForgotPasswordPage` is static) |
| **FR-03** | Functional | Product Catalog, Search, Virtual Categories & Spec Filtering | Guest / Customer | High | **Implemented** |
| **FR-04** | Functional | PC Builder (12 Slots, 9 Compatibility Rules, Wattage) | Guest / Customer | High | **Implemented** |
| **FR-05** | Functional | Product Comparison (Category Lock + Persona Scoring) | Guest / Customer | Medium | **Partial** (FE local scoring; BE `/ai/compare` unused) |
| **FR-06** | Functional | AI Advisory (Floating Chatbot, 5-Step Survey, Product Q&A) | Guest / Customer | High | **Implemented** (Survey omits `software`/`excluded`; Gemini optional) |
| **FR-07** | Functional | Shopping Cart & Atomic Guest-to-User Merge | Guest / Customer | High | **Implemented** |
| **FR-08** | Functional | Checkout, Coupon & Atomic Stock Deduction | Guest / Customer | High | **Partial** (Ignores Flash Sale price/sold & `Coupon.startsAt`) |
| **FR-09** | Functional | Online Payment (VNPay HMAC-SHA512 & IPN/Callback) | Guest / Customer | High | **Partial** (BE implemented; FE `CheckoutPage` bypasses it) |
| **FR-10** | Functional | Order Tracking & Customer Cancellation | Guest / Customer | High | **Partial** (BE works; `OrderTrackingPage` UI is hardcoded) |
| **FR-11** | Functional | Verified-Purchase Reviews & Admin Moderation | Customer / Admin | Medium | **Implemented** |
| **FR-12** | Functional | Customer Return Requests (7-day RMA) & Admin Resolution | Customer / Admin | High | **Partial** (FE `/admin/returns` route missing in `AppRoutes.tsx`) |
| **FR-13** | Functional | Store Backoffice CRUD (Products, Categories, Brands, Coupons, Flash Sales, Posts, Banners, Users) | Admin / Staff | High | **Implemented** (`Settings` tab static; `inventory` omitted from sidebar) |
| **FR-14** | Functional | Purchasing (Suppliers, PO, GRN) & MWAC/SellerMargin Analytics | Staff / Admin | Medium | **Not Implemented** |
| **BR-01** | Business Rule | Single-Vendor Boundary (1 Store, 3 Account Roles) | All | Critical | **Implemented** |
| **BR-02** | Business Rule | Public Product Eligibility (Active Product + Category + Brand) | Guest / Customer | High | **Implemented** |
| **BR-03** | Business Rule | Coupon Percentage Cap (`<= 20%`) | Admin | Medium | **Implemented** |
| **BR-04** | Business Rule | 7-Day `DELIVERED` Return Window & `isResellable` Restock | Customer / Admin | High | **Implemented** |
| **NFR-01** | Non-Functional | Monetary Precision (`DECIMAL(18,2)` in MySQL) | System | Critical | **Implemented** |
| **NFR-02** | Non-Functional | Rate Limiting (7 Tiers on Auth, Orders, AI, Global API) | System | High | **Implemented** |
| **SEC-01** | Security | RBAC (`requireAuth`), Anti-IDOR, Guest PII Masking, `bcrypt` | System | Critical | **Implemented** |
| **INT-01** | Integration | VNPay HMAC-SHA512 + Gemini 1.5 Flash + SMTP/Resend | System | High | **Partial** (VNPay FE disconnected; Gemini/SMTP optional) |

---

## 2. Traceability Matrix

| Req ID | Pain Point | Use Case | Frontend | Backend | Database | Tests | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-01** | PP-07 | UC-01 | `LoginPage`, `RegisterPage` | `auth.*` | `users` | `seed_and_auth_credentials.test.ts` | **Implemented** |
| **FR-02** | — | — | `ForgotPasswordPage` (static), `ResetPasswordPage` | `auth.service.ts`, `email.service.ts` | `users` | `auth_password_reset_security.test.ts`, `ResetPasswordFlow.test.tsx` | **Partial** |
| **FR-03** | PP-01 | — | `SearchPage`, `ProductDetailPage`, `StorefrontHome` | `catalog.*` | `products`, `categories`, `brands`, `product_images` | `storefront.integration.test.ts`, `task3_b04_*` | **Implemented** |
| **FR-04** | PP-04 | UC-02 | `PcBuilderPage`, `pcBuilderCompatibility.ts` | `catalog.routes` | `products`, `categories` | `def_rt_02_pc_builder_compatibility.test.tsx` | **Implemented** |
| **FR-05** | PP-03 | UC-03 | `ComparePage` | `ai.service.ts` (unused) | `products` | `personaScoring.test.ts` | **Partial** |
| **FR-06** | PP-02, PP-05 | UC-03 | `AiAssistantPage`, `FloatingChatbot`, `ProductDetailPage` | `ai.*` | `ai_assistant_logs`, `product_ai_chat_histories` | `commerce_and_ai.integration.test.ts`, `task2_b03_*` | **Implemented** |
| **FR-07** | PP-07 | UC-01 | `CartPage`, `cartService.ts` | `cart.*` | `carts`, `cart_items` | `phase_b_cart_merge.test.ts`, `m6_1_guest_cart_merge.test.tsx` | **Implemented** |
| **FR-08** | PP-08, PP-13 | UC-01 | `CheckoutPage` | `order.service.ts` | `orders`, `order_items`, `coupons`, `inventory_logs` | `b01_order_product_eligibility.test.ts`, `rbac_and_concurrency.test.ts` | **Partial** |
| **FR-09** | PP-08 | UC-01 | `CheckoutPage` (missing call), `CheckoutSuccessPage` (fake label) | `payment.*` | `orders` | `payment_security.test.ts` | **Partial** |
| **FR-10** | PP-09 | UC-01 | `OrderTrackingPage` (hardcoded UI), `ProfilePage` | `order.*` | `orders`, `inventory_logs` | `phase_a_security_remediation.test.ts` | **Partial** |
| **FR-11** | PP-12 | UC-04 | `ReviewList`, `ReviewFormModal` | `review.*` | `reviews` | `phase_b_customer_reviews.test.ts`, `review_p2002_isolation.unit.test.ts` | **Implemented** |
| **FR-12** | PP-10 | UC-05 | `CustomerReturnsTab`, `AdminReturnsTab` (`/admin/returns` 404) | `return.*` | `return_requests`, `return_items`, `return_audit_logs` | `returns_state_machine.unit.test.ts`, `phase_b_returns_and_admin_crud.test.ts`, `def_rt_05_*`, `m6_4_*` | **Partial** |
| **FR-13** | PP-13 | — | `AdminDashboardPage` | `admin.*` | `products`, `categories`, `brands`, `coupons`, `flash_sales`, `posts`, `banners`, `users`, `inventory_logs` | `def_rt_15_*`, `task4_b05_*` | **Implemented** |
| **FR-14** | PP-14, PP-15 | — | None | None | `order_items.cogs_amount` (unused) | None | **Not Implemented** |

# 01 — REPOSITORY INVENTORY

- **Repository:** `https://github.com/ntrungz0704/Nexora`
- **Local Workspace:** `D:\02_Dự Án Phần Mềm\Nexora`
- **Branch / HEAD SHA:** `main` @ `07b8ec91e86ab148d1665717cc319cdb00a214e5`
- **Remote Branches:** `origin/main`, `origin/audit/full-repository-remediation`
- **Uncommitted Changes:** `package-lock.json` (`7 insertions(+), 108 deletions(-)`)

---

## 1. Architecture Overview

Nexora is an npm Workspaces **Modular Monolith** Monorepo:
- `apps/web` (`@nexora/web`): React 19 + TypeScript + Vite + Tailwind CSS v4 SPA.
- `apps/api` (`@nexora/api`): Node.js 22 LTS + Express + TypeScript + Prisma ORM + Zod REST API (`/api/v1`).
- `packages/shared` (`@nexora/shared`): Shared Zod schemas, DTOs, and `personaScoring.ts`.
- `packages/config` (`@nexora/config`): Shared constants (`NEXORA_APP_NAME`, `NEXORA_ROLES`, `NEXORA_OFFICIAL_BRANCHES`).
- `prisma/`: MySQL 8.4 LTS schema (`schema.prisma`, 26 models, 11 enums), 8 migrations, seed scripts (`seed.ts`, `seed_techpilot_full.ts`, `seed_nexora_catalog.sql`).
- `docker/` & `docker-compose.yml`: MySQL 8.4 + API + Web (Nginx) containers.
- `.github/workflows/ci.yml`: CI jobs `quality-and-build` (typecheck, lint, format:check, prisma validate, `test:unit`, build) and `mysql-integration` (MySQL 8.4 service, `db:deploy`, `db:seed`, full `npm run test`, `test:integration`).
- Read-only legacy reference directories (`.gitignore`d / protected by `AGENTS.md`): `TechPilot/`, `audit-output/`.

---

## 2. Backend Module Inventory (`apps/api/src`)

| Module | Files | Key Endpoints (`/api/v1/...`) | Primary Purpose & Status |
| :--- | :--- | :--- | :--- |
| **Core App & Middleware** | `app.ts`, `server.ts`, `config/env.ts`, `config/swagger.ts`, `common/errors.ts`, `common/http.ts`, `common/prisma.ts`, `middleware/*` | `/api/docs`, `/api/docs.json` | Helmet, CORS allowlist, JSON 1MB limit, BigInt serialization, 7 rate-limit tiers, central error handler. **Gap:** `swagger.ts` only documents 3 `system` routes. |
| **system** | `system.routes.ts`, `system.controller.ts`, `system.service.ts`, `system.repository.ts` | `GET /health`, `GET /system/meta`, `POST /system/echo-check` | **Implemented.** DB ping, foundation counts (`users`, `store_settings`), Zod echo check. |
| **auth** | `auth.routes.ts`, `auth.controller.ts`, `auth.service.ts`, `auth.middleware.ts` | `POST /auth/login`, `POST /auth/register`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me` | **Implemented.** JWT (7d), bcryptjs (10 rounds), 15m password reset JWT with `hashSig` concurrency guard, guest cart merge on login/register. |
| **email** | `email.service.ts` | Internal service | **Implemented.** `streamTransport` (test), Nodemailer SMTP, or Resend API. |
| **profile** | `profile.routes.ts`, `profile.controller.ts`, `profile.service.ts` | `GET/PUT /profile`, `PUT /profile/password`, `GET/POST/PUT/DELETE/PATCH /profile/addresses*`, `GET/PATCH /profile/notifications*`, `GET/POST /profile/returns*` | **Implemented.** Ownership checks, `FOR UPDATE` address default locking, customer RMA creation/listing. |
| **catalog** | `catalog.routes.ts`, `catalog.controller.ts`, `catalog.service.ts`, `catalog.repository.ts`, `review.controller.ts`, `review.service.ts` | `GET /catalog/categories`, `GET /catalog/banners`, `GET /catalog/brands`, `GET /catalog/products`, `GET /catalog/products/flash-sale`, `GET /catalog/products/featured`, `GET /catalog/products/:slug`, `GET/POST /catalog/products/:id/reviews*`, `PUT/DELETE /catalog/reviews/:id` | **Implemented.** Virtual category mapping, `PUBLIC_PRODUCT_ELIGIBILITY_WHERE`, verified-purchase (`DELIVERED`) review gating, `P2002` race handling. |
| **cart** | `cart.routes.ts`, `cart.controller.ts`, `cart.service.ts` | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`, `POST /cart/merge` | **Implemented.** Guest (`x-guest-session-id`) + User cart, atomic `FOR UPDATE`/`FOR SHARE` merge with stock capping. |
| **wishlist** | `wishlist.routes.ts`, `wishlist.controller.ts`, `wishlist.service.ts` | `GET /wishlist`, `GET /wishlist/count`, `POST /wishlist/toggle`, `DELETE /wishlist/:productId` | **Implemented.** User-scoped saved products. |
| **order** | `order.routes.ts`, `order.controller.ts`, `order.service.ts`, `return.controller.ts`, `return.service.ts` | `POST /orders`, `GET /orders/track`, `GET /orders/detail/:code`, `GET /orders/my-orders`, `POST /orders/:code/cancel` | **Implemented (with gaps).** Atomic stock decrement (`InventoryLog` `SALE`), guest PII masking, customer cancel (`PENDING`/`CONFIRMED`), 7-day RMA state machine. **Gaps:** Ignores `FlashSaleItem` price/sold & `Coupon.startsAt`; `cogsAmount` unused. |
| **payment** | `payment.routes.ts`, `payment.controller.ts`, `payment.service.ts` | `POST /payment/vnpay/create-url`, `GET /payment/vnpay/callback`, `POST /payment/simulate` (non-prod) | **Implemented.** HMAC-SHA512 signing/verification, amount match, idempotent `PAID` handling. `VIETQR`/`BANK_TRANSFER` enums have no gateway endpoints. |
| **marketing** | `marketing.routes.ts`, `marketing.controller.ts`, `marketing.service.ts` | `GET /marketing/coupons`, `POST /marketing/coupons/validate`, `GET /marketing/flash-sales/active`, `GET /marketing/posts`, `GET /marketing/posts/:slug`, `GET /marketing/reviews` | **Implemented.** Note: `validateCoupon` ignores `startsAt`; `getPublicReviews` does not filter `status: 'APPROVED'`. |
| **ai** | `ai.routes.ts`, `ai.controller.ts`, `ai.service.ts` | `POST /ai/chatbot/query`, `POST /ai/assistant/survey`, `POST /ai/compare`, `POST /ai/product-chat` | **Partial.** Chatbot & Product Chat call Gemini 1.5 Flash (4s timeout) with rule/template fallbacks. Survey (`nexora_scoring_v2`) & Compare are deterministic/template-only. |
| **admin** | `admin.routes.ts`, `admin.controller.ts`, `admin.service.ts` | `/admin/dashboard/summary`, `/admin/products*`, `/admin/categories*`, `/admin/brands*`, `/admin/orders*`, `/admin/inventory/*`, `/admin/coupons*`, `/admin/flash-sales*`, `/admin/banners*`, `/admin/posts*`, `/admin/users*`, `/admin/reviews*`, `/admin/returns*` | **Partial.** Guarded by `ADMIN`/`STAFF` (`users/:id/role` & `toggle` are `ADMIN`-only). Coupon % capped at 20%. **Missing:** `suppliers`, `PO`, `GRN`, `SellerMargin`, `store_settings` API, `audit_logs` writes, VAT invoice, CSV/XLSX export. Admin AI generators are static templates. |

---

## 3. Frontend Module Inventory (`apps/web/src`)

| Module | Primary User | Key Files & Routes | API Dependencies | Implementation Status & Limitations |
| :--- | :--- | :--- | :--- | :--- |
| **Infra & Services** | All | `app/App.tsx`, `app/providers.tsx`, `routes/AppRoutes.tsx`, `lib/*`, `services/*` | All `/api/v1/*` | **Implemented.** Cross-tab auth cache isolation (`sessionEpoch`), `apiClient` Bearer + `x-guest-session-id`. `wishlistService` uses raw `fetch`. |
| **Storefront Home** | Guest / Customer | `StorefrontHome.tsx`, `StorefrontHeader.tsx`, `StorefrontFooter.tsx`, `CategorySidebar.tsx`, `HeroCarousel.tsx`, `PromoCards.tsx`, `FlashSaleSection.tsx`, `ProductCatalogSection.tsx`, `ProductCard.tsx`, `PromoPopup.tsx` (`/`, `/home`) | `/catalog/*`, `/marketing/*`, `/cart/items`, `/wishlist/*` | **Partial.** `ProductCard` hardcodes `(24)` 5-star badge & `17/25` flash-sale bar; newsletter form is no-op; hotline conflict (`1900 1234` vs `1800 2097`). |
| **Catalog & Search** | Guest / Customer | `SearchPage.tsx`, `ProductDetailPage.tsx`, `ReviewList.tsx`, `ReviewFormModal.tsx` (`/search`, `/category/:slug`, `/product/:slug`) | `/catalog/*`, `/ai/product-chat`, `/cart/items` | **Implemented.** Client-side filtering on `limit: 1000`; verified-purchase review CRUD; AI product Q&A. |
| **Wishlist** | Customer | `WishlistPage.tsx` (`/wishlist`) | `/wishlist/*`, `/cart/items` | **Implemented.** Redirects unauthenticated users to `/auth/login`. |
| **Cart** | Guest / Customer | `CartPage.tsx` (`/cart`) | `/cart/*`, `/marketing/coupons*` | **Implemented.** Passive guest merge, stock clamping. Coupon validated here does not carry over to `CheckoutPage`; label hardcodes `(10%)`. |
| **Checkout & Success** | Guest / Customer | `CheckoutPage.tsx`, `CheckoutSuccessPage.tsx` (`/checkout`, `/checkout/success`) | `POST /orders`, `/marketing/coupons*` | **Partial (Critical Gap).** Never calls `/payment/vnpay/create-url`; `CheckoutSuccessPage` falsely shows `"Đã thanh toán"` for `VNPAY` and has fake fallback `NEX-20261119-8921`. |
| **PC Builder** | Guest / Customer | `PcBuilderPage.tsx`, `lib/pcBuilderCompatibility.ts` (`/build-pc`, `/pc-builder`) | `GET /catalog/products`, `POST /cart/items` | **Implemented.** 12 slots, 9 compatibility rules, PSU wattage calc. `isOwned` slots excluded from compatibility checks. |
| **Product Compare** | Guest / Customer | `ComparePage.tsx` (`/compare`) | `GET /catalog/products` | **Partial.** Runs client-side `rankComparedProducts` (`setTimeout 800ms`); never calls `POST /ai/compare`; warranty row hardcoded. |
| **AI Assistant & Chatbot** | Guest / Customer | `AiAssistantPage.tsx`, `FloatingChatbot.tsx` (`/ai-assistant`, global overlay) | `POST /ai/assistant/survey`, `POST /ai/chatbot/query`, `POST /cart/items` | **Implemented.** `AiAssistantPage` omits `software` & `excluded` fields from survey payload. |
| **Order Tracking** | Guest / Customer | `OrderTrackingPage.tsx` (`/order-tracking`) | `GET /orders/track`, `GET /orders/detail/:code` | **Partial (Buggy UI).** Hardcodes `'🚚 ĐANG VẬN CHUYỂN'` badge, 5-step timeline, and fallback `'VNPOST-88291039'`. |
| **Profile & Returns** | Customer | `ProfilePage.tsx`, `CustomerReturnsTab.tsx` (`/profile*`, `/orders`) | `/profile/*`, `/orders/my-orders`, `/profile/returns*` | **Implemented.** No route-level auth redirect on `/profile*`; `/profile/orders/:id` doesn't auto-open modal. |
| **Auth** | Guest | `LoginPage.tsx`, `RegisterPage.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `AuthModal.tsx` | `/auth/login`, `/auth/register`, `/auth/reset-password`, `/auth/me` | **Partial.** `ForgotPasswordPage` is static/fake (never calls `/auth/forgot-password`); `RegisterPage` links to missing `/policy/terms` (404). |
| **Trade-In, Stores, News, Policy, Info** | Guest / Customer | `TradeInPage.tsx`, `StoresPage.tsx`, `NewsPage.tsx`, `PostDetailPage.tsx`, `PolicyPage.tsx`, `AboutPage.tsx`, `CareersPage.tsx`, `ContactPage.tsx`, `GuidePage.tsx`, `TechnicalSupportPage.tsx` | `/marketing/posts*` (News only) | **News: Implemented.** **Trade-In, Stores, Policy, Info: Static** (contact/careers/support forms save to `localStorage` only). |
| **Admin Backoffice** | Admin / Staff | `AdminDashboardPage.tsx`, `AdminReturnsTab.tsx`, `adminApiError.ts` (`/admin/*`) | `/admin/*` | **Partial.** **Bug:** `/admin/returns` missing from `AppRoutes.tsx` (404). `inventory` omitted from sidebar nav. `Settings` tab is static. No `SellerMargin`, `AuditLog`, or `Suppliers/PO/GRN` tabs. |

---

## 4. Database, Shared Packages & Test Suite Summary

- **Prisma (`prisma/schema.prisma`):** 26 models, 11 enums, 8 migrations (`20261118162807` through `20261122160000`).
- **Shared (`packages/shared`, `packages/config`):** Strict Zod wire contracts + `personaScoring.ts`.
- **Tests (44 files, 433 `it`/`test` cases):**
  - `apps/api/tests`: 22 files (247 cases) — unit, RBAC, IDOR, concurrency, password reset, cart merge, order eligibility, payment security, reviews `P2002`, returns state machine, live MySQL integration.
  - `apps/web/tests`: 18 files (169 cases) — RTL/Vitest component & flow tests (guest cart merge, profile, reviews, returns, PC builder, admin returns, error handling, quantity clamping).
  - `packages/shared/tests`: 2 files (8 cases) — config constants, RBAC enum guard, persona scoring.
  - `tests/e2e`: 2 files (9 cases) — Playwright E2E (`foundation.spec.ts`, `storefront_journeys.spec.ts`).

# 00 — EXECUTIVE SUMMARY: NEXORA FULL PROJECT AUDIT & DOCUMENTATION RECONSTRUCTION

- **Audit Date:** 2026-12-18
- **Repository:** `https://github.com/ntrungz0704/Nexora` (Local path: `D:\02_Dự Án Phần Mềm\Nexora`)
- **Branch / HEAD SHA:** `main` @ `07b8ec91e86ab148d1665717cc319cdb00a214e5` (Uncommitted change: `package-lock.json` only)
- **Target Graduation DOCX:** `xuanntt15_Website thương mại điện tử công nghệ Nexora_Website the Nexora Technology E-Commerce Platform.docx`
- **Reference Baseline DOCX:** `Dự Án 1.docx` (TechPilot — PHP 8 MVC)
- **Audit Scope:** Stage A — Read-Only Evidence-Driven Audit & Replacement Drafts for Sections `1.2`, `2.1`, and `2.2`

---

## 1. Overall Findings

Nexora is an actively implemented **Single-Vendor Hardware E-Commerce & Store Operations Platform** built as an npm Workspaces **Modular Monolith**:

- **Frontend (`apps/web`):** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form, Zod, Axios. Covers storefront home, faceted search/catalog, product details & verified-purchase reviews, wishlist, guest+customer cart with merge, checkout, order tracking, 12-slot PC Builder (9 compatibility rules), 5-step AI Assistant, Floating Chatbot, Product Comparison, Trade-In estimator, Profile/Addresses/Notifications, Customer Returns (RMA), and Admin Backoffice.
- **Backend (`apps/api`):** Node.js 22 LTS, Express, TypeScript, Prisma ORM, Zod, Helmet, CORS, rate limiting (`express-rate-limit`), Swagger/OpenAPI (`/api/docs`). Contains 12 modules (`system`, `auth`, `profile`, `catalog`, `cart`, `wishlist`, `order`, `payment`, `marketing`, `ai`, `admin`, `email`).
- **Database (`prisma/`):** MySQL 8.4 LTS with **26 Prisma models**, **11 enums**, and **8 append-only migrations**.
- **Shared Packages (`packages/shared`, `packages/config`):** Shared Zod schemas, DTOs, role/branch constants, and `personaScoring.ts` (50–99 point hardware scoring engine).
- **Automated Tests:** **44 test files** containing **433 `it`/`test` cases** across `apps/api/tests` (22 files, 247 cases), `apps/web/tests` (18 files, 169 cases), `packages/shared/tests` (2 files, 8 cases), and `tests/e2e` (2 files, 9 cases), plus GitHub Actions CI (`.github/workflows/ci.yml`).

---

## 2. Current Project Implementation Status (Reality vs. Claims)

| Domain / Capability | Actual Status | Key Evidence & Gaps |
| :--- | :--- | :--- |
| **Storefront, Catalog, Search, Reviews** | **Implemented** | Public product eligibility enforces `ACTIVE` product + `isActive` category + active/null brand. Reviews require verified `DELIVERED` purchase. `ProductCard` still hardcodes `(24)` 5-star badge & `17/25` flash-sale bar. |
| **Cart & Guest-to-User Merge** | **Implemented** | Atomic `$transaction` with `FOR UPDATE` / `FOR SHARE`, stock capping, inactive item filtering, and guest cart deletion. |
| **Checkout & Order Processing** | **Partial** | `POST /api/v1/orders` performs atomic stock decrement (`InventoryLog` `SALE`), shipping fee (`0` >= 500k else `30k`), coupon usage increment. **Gaps:** `OrderService` ignores `FlashSaleItem.flashSalePrice` / `quantitySold` and `Coupon.startsAt`; `CheckoutPage` does **not** call `/payment/vnpay/create-url` when `VNPAY`/`VIETQR` is selected and falsely displays `"Đã thanh toán"` on `/checkout/success`. |
| **VNPay Backend Gateway** | **Implemented (BE only)** | `POST /payment/vnpay/create-url` + `GET /payment/vnpay/callback` implement `HMAC-SHA512` & amount verification, but **frontend `CheckoutPage` never invokes it**. |
| **Order Tracking** | **Partial (Buggy UI)** | Backend `GET /orders/track` & `/orders/detail/:code` mask guest PII properly. **UI Bug:** `OrderTrackingPage` hardcodes `'🚚 ĐANG VẬN CHUYỂN'` badge and 5-step timeline regardless of actual `orderStatus`. |
| **PC Builder** | **Implemented** | 12 slots, 9 compatibility rules, PSU wattage estimator, localStorage persistence, sequential add-to-cart. Owned parts (`isOwned`) are excluded from compatibility checks. |
| **AI Systems (4 endpoints)** | **Partial** | Floating Chatbot & Product Chat optionally call Gemini 1.5 Flash (4s timeout) with rule/template fallbacks. 5-Step Survey (`nexora_scoring_v2`) & AI Compare are deterministic/template-based (no Gemini). `ComparePage` uses client-side `rankComparedProducts` (`setTimeout 800ms`) without calling `/ai/compare`. Admin AI generators return static templates. |
| **Returns / RMA** | **Implemented (FE route bug)** | Customer RMA (`CustomerReturnsTab`) + 7-day `DELIVERED` window + strict state machine (`PENDING -> APPROVED/REJECTED -> PROCESSING -> COMPLETED`) + `ReturnAuditLog` + `isResellable` stock restoration. **Bug:** `/admin/returns` is missing from `AppRoutes.tsx` (hits 404). |
| **STAFF Role & Operations** | **Governance-Restricted / Partial** | `STAFF` enum exists; backend allows `STAFF` on most `/admin/*` endpoints (except user role/toggle). Per `FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md`, dedicated STAFF UI/workflows are **Future Scope**. |
| **Suppliers, PO, GRN, MWAC COGS, SellerMargin** | **Not Implemented** | Only `OrderItem.cogsAmount` (`Decimal?`) exists as an unused schema column. Zero tables, endpoints, or UI for Suppliers, Purchase Orders, Goods Receipts, MWAC/FIFO COGS, or SellerMargin analytics. |
| **Store Settings, Global Audit Logs, VAT Invoice, CSV/XLSX Export** | **Not Implemented / Schema-only** | `store_settings` is seeded only (Admin Settings tab is static); `audit_logs` is never written at runtime; no invoice or CSV/XLSX export exists. |
| **Trade-In, Stores, Policies, Forgot Password UI** | **Static / Broken** | `TradeInPage` & `StoresPage` are client-only; `ForgotPasswordPage` never calls `POST /auth/forgot-password`; `RegisterPage` links to missing `/policy/terms`. |

---

## 3. Main Graduation DOCX Problems (`xuanntt15_...docx`)

1. **Severe Domain Mismatch (TTO.SH LMS Contamination):** Sections `2.1`, `2.2`, `2.3`, `3`, `4`, `5`, `6`, `7`, and `8` of `xuanntt15_...docx` are largely copied from an unrelated **TTO.SH online coding/learning platform** (students, instructors, courses, chapters, lessons, quizzes, Monaco code editor, certificates, PostgreSQL + Laravel + Next.js + Railway + MoMo/ZaloPay).
2. **Incomplete Section 1.2 (Ban dự án):** 4 of 5 members have blank/truncated responsibilities (`"Thực thiện viết t -"`, `"-"`, `"-"`, `"-"`), and Nguyễn Minh Hiếu's student ID conflicts (`PS47348` on cover vs `PS47378` in Section 1.2, `Dự Án 1.docx`, and `BAO_CAO_DATN_NEXORA.md`).
3. **Outdated Internal Repo Docs:** Even inside the Nexora repo, `docs/database/ERD.md` and `docs/database/DATA_DICTIONARY.md` still show only 3 Phase-1 tables (`users`, `store_settings`, `audit_logs`), `NEXORA_COMPLETE_REPOSITORY_INVENTORY.md` cites outdated counts (20 models, 20 test files), and `BAO_CAO_DATN_NEXORA.md` claims SellerMargin analytics as if implemented.

---

## 4. Major Business & Architectural Inconsistencies

1. **Single-Vendor Boundary vs. TTO.SH Multi-Role LMS:** Nexora is strictly a Single-Vendor Hardware Retail Store (`GUEST`, `CUSTOMER`, `STAFF`, `ADMIN`), not an LMS or multi-vendor marketplace.
2. **Checkout Payment Flow Disconnect:** Backend VNPay HMAC-SHA512 integration exists, but `CheckoutPage.tsx` bypasses it and marks `VNPAY` orders as paid on the success screen.
3. **Promotions Enforcement Gap:** Flash Sale prices/limits and `Coupon.startsAt` exist in DB/Admin CRUD, but `OrderService.createOrder` ignores both.
4. **Documentation vs. Schema Drift:** Repo ERD docs (3 tables) vs. `prisma/schema.prisma` (26 models, 11 enums) vs. TTO.SH DOCX ERD (ULID/PostgreSQL course tables).

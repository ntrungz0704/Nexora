# WP-AUTH-01 — Existing Authentication, Guest Checkout, Email OTP & SePay Audit

- **Repository:** `ntrungz0704/Nexora`
- **Branch:** `feat/auth-guest-checkout-email-otp`
- **Base Commit:** `fbed843` (`fe(checkout): cho phep dat hang khong can dang nhap bo ep login`)
- **Date:** `2026-12-28`
- **Status:** `PASS` (Audit Complete — No destructive DB or production changes)

---

## 1. Existing Integrations (REUSE — DO NOT REBUILD)

| Integration                    | Status                 | Evidence / Files                                                                                                                                                        | Notes                                                                                                                                                       |
| ------------------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Google OAuth (GIS)**         | `VERIFIED IMPLEMENTED` | `apps/api/src/modules/auth/auth.routes.ts` (`POST /api/v1/auth/google`), `apps/web/src/features/auth/GoogleLoginButton.tsx`                                             | Reused as-is. Client ID configured in `.env` & `apps/web/.env`.                                                                                             |
| **SePay VietQR Payment**       | `VERIFIED IMPLEMENTED` | `apps/api/src/modules/payment/payment.routes.ts` (`POST /api/v1/payment/sepay/webhook`), `payment.service.ts`, `apps/web/src/features/checkout/CheckoutSuccessPage.tsx` | Linked to VietinBank (`108875292318` — `NGUYEN TRUNG`). Uses `SEPAY_WEBHOOK_API_KEY` + `crypto.timingSafeEqual` + idempotent `PAID`/`CONFIRMED` transition. |
| **VNPay Sandbox**              | `VERIFIED IMPLEMENTED` | `apps/api/src/modules/payment/payment.routes.ts` (`POST /vnpay/create-url`, `GET /vnpay/callback`)                                                                      | Preserved as-is.                                                                                                                                            |
| **Email Service (Nodemailer)** | `VERIFIED IMPLEMENTED` | `apps/api/src/modules/email/email.service.ts`                                                                                                                           | Supports Gmail SMTP (`SMTP_HOST`), `EMAIL_PROVIDER=test` stream transport, and checks `RESEND_API_KEY`.                                                     |
| **Password Auth & Reset**      | `VERIFIED IMPLEMENTED` | `apps/api/src/modules/auth/auth.routes.ts` (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/me`)                                                        | Protected by `rateLimiters.authLoginRegister`, `passwordResetRequest`, `passwordResetConfirm`.                                                              |

---

## 2. Official Roles & Authorization Policy

- Database roles remain strictly: **`CUSTOMER`**, **`STAFF`**, **`ADMIN`**.
- **No `GUEST` database role** is created.
- **`ADMIN`:** Read-only store owner (`ADMIN_READ_ONLY` middleware returns `403` on mutations; UI hides/disables operational controls).
- **`STAFF`:** Operational store employee.
- **`ADMIN` and `STAFF`:** Blocked from placing customer orders at `CheckoutPage.tsx` (`e154a62`).

---

## 3. Feature Gap Matrix

| Capability                         | Status                               | Files / Notes                                                                                                                           |
| ---------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Google OAuth Login                 | `VERIFIED IMPLEMENTED`               | `POST /api/v1/auth/google` — sends welcome email on first signup.                                                                       |
| Email + Password Auth              | `VERIFIED IMPLEMENTED`               | `POST /login`, `/register`, `/forgot-password`, `/reset-password`.                                                                      |
| Logged-in `/auth/login` Redirect   | `VERIFIED IMPLEMENTED`               | `LoginPage.tsx` redirects `ADMIN`/`STAFF` → `/admin`, `CUSTOMER` → `/` (`b7a5df5`).                                                     |
| Guest Checkout (no forced login)   | `VERIFIED IMPLEMENTED`               | `CheckoutPage.tsx` no longer redirects unauthenticated users to login (`fbed843`).                                                      |
| SePay Real VietQR + Webhook        | `VERIFIED IMPLEMENTED`               | `POST /api/v1/payment/sepay/webhook` + `CheckoutSuccessPage.tsx` QR block (`d29e72a`, `587c6a9`).                                       |
| Passwordless Email OTP Login       | `APPROVED BUT NOT IMPLEMENTED`       | Planned for `WP-AUTH-02` & `WP-AUTH-03` using existing `EmailService`.                                                                  |
| Email Verification OTP on Register | `APPROVED BUT NOT IMPLEMENTED`       | Planned for `WP-AUTH-02` & `WP-AUTH-03`.                                                                                                |
| Verified Guest Order Claim         | `APPROVED BUT NOT IMPLEMENTED`       | Must NOT auto-link solely by phone number. Planned for `WP-AUTH-05` with explicit audit trail and isolated MySQL 8.4 migration testing. |
| Loyalty Points & Membership Tiers  | `PROPOSED — OWNER APPROVAL REQUIRED` | Pending threshold/conversion rate decisions.                                                                                            |

---

## 4. Recommended Implementation Order (Next Work Packages)

1. **`WP-AUTH-02` — Email OTP Foundation:** Extend `EmailService` with hashed OTP generation, expiry (`5m`), attempt limit, resend cooldown, and rate limiting.
2. **`WP-AUTH-03` — Email Verification & Passwordless OTP:** Add OTP verification & passwordless `CUSTOMER`-only login endpoints (never allow passwordless login for `ADMIN`/`STAFF`).
3. **`WP-AUTH-04` — Guest Checkout Hardening:** Confirm backend allows nullable `email` / optional `userId` on guest orders and preserves recipient snapshot independently of profile edits.
4. **`WP-AUTH-05` — Guest Order Claim:** Explicit verification + atomic Prisma transaction + audit trail (no auto-link by phone alone).
5. **`WP-AUTH-06..08` — UI, SePay Regression & Release Readiness.**

---

## 5. Git & Database Safety Confirmation

- No database migrations executed.
- No production or shared data modified.
- `main` branch was NOT modified by this audit work package.
- Zero secrets or API keys committed.

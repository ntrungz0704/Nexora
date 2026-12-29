# WP-AUTH-03 — Execution Report (HMAC-SHA-256 OTP Hardening)

- **Branch:** `feat/auth-passwordless-email-otp`
- **Base Commit:** `b96598b` (`origin/main`)
- **Date:** `2026-12-28`
- **Status:** `PASS_WITH_LIMITATIONS`

## A. Security Hardening Completed

- Upgraded `apps/api/src/modules/email/otp.service.ts` from plain `SHA-256` to **`HMAC-SHA-256`** using server-side secret **`OTP_HMAC_SECRET`**.
- Removed any hardcoded fallback secret: missing `OTP_HMAC_SECRET` fails safely with `500 OTP_CONFIG_ERROR`.
- Preserved: `crypto.randomInt`, `crypto.timingSafeEqual`, 5-minute expiry, 60-second resend cooldown, max failed attempts lockout, single-use consumption, and zero plaintext OTP logging.

## B. Compatibility

- Google OAuth (`POST /api/v1/auth/google`): untouched and reused.
- SePay VietQR (`POST /api/v1/payment/sepay/webhook`): untouched and reused.
- Guest Checkout: untouched.
- No Prisma schema changes or migrations.
- `main` branch: untouched.

## C. Remaining Work

- Public `CUSTOMER`-only passwordless OTP login & registration email verification endpoints (`auth.routes.ts` / `auth.controller.ts`) and UI wiring remain pending next commit on this branch.

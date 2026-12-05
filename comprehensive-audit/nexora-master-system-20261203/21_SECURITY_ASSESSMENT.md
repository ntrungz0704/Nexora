# 21 — SECURITY ASSESSMENT

- **Authentication & Passwords:** Password hashing via bcrypt/Argon2; JWT verification in middleware; reset password tokens hashed/validated (`auth_password_reset_security.test.ts`); Google SSO button explicitly disabled with unavailable notice (`DEF-RT-03`).
- **Authorization & Anti-IDOR:**
  - Backend enforces RBAC (`CUSTOMER`, `STAFF`, `ADMIN`) and resource ownership (`task1_cart_remove_item_idor.test.ts`, `b02_cart_eligibility_and_ownership.test.ts`, `phase_b_profile_addresses.test.ts`).
  - Frontend `/admin` redirects unauthenticated users to `/login` (`33a4f9b`); `AdminReturnsTab` restricts state transitions to `isAdmin` (backed by backend `ADMIN` RBAC).
  - `401` triggers `authService.logout()`, whereas `403` surfaces alert without clearing valid session (`adminApiError.ts`).
- **Payment Security:** VNPay callback verifies HMAC signature (`payment_security.test.ts`).
- **Gaps / Risks:** Static `StoresPage` & `TradeInPage` have no backend; rate limiting (`429`) tested in frontend error handler (`DEF-RT-15`), full penetration/DAST scan not executed in this audit.

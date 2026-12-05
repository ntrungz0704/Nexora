# 10 — BUSINESS PROCESS CATALOG

1. **Guest Cart -> Login Merge -> Checkout:** Guest receives `guest_session_id` cart -> logs in -> `POST /api/v1/cart/merge` merges quantities respecting stock -> `POST /api/v1/orders` validates stock/coupon/shipping in a Prisma ACID transaction and decrements `stock_quantity`.
2. **Payment Lifecycle:** COD marks payment `UNPAID` (`PENDING` order); VNPay generates signed HMAC URL and verifies `GET /api/v1/payment/vnpay/callback` signature idempotently.
3. **Return & Stock Restoration:** Customer submits return within 7 days of `deliveredAt` -> Admin reviews in `AdminReturnsTab` -> transitions `PENDING -> APPROVED -> PROCESSING -> COMPLETED` -> backend restores stock for items marked `isResellable: true` and writes `ReturnAuditLog`.

```mermaid
sequenceDiagram
  participant C as Customer
  participant FE as AdminReturnsTab
  participant API as ReturnController/Service
  participant DB as MySQL (Prisma Tx)
  C->>API: POST /profile/returns (DELIVERED <= 7d)
  API->>DB: INSERT return_requests (PENDING) + return_audit_logs
  FE->>API: PATCH /admin/returns/:id/status (APPROVED -> PROCESSING -> COMPLETED)
  API->>DB: Update status + restore stock if isResellable + AuditLog
```

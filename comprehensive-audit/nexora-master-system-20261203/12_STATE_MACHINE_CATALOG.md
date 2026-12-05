# 12 — STATE MACHINE CATALOG

| Entity          | Current State         | Event            | Guard                | Next State   | Side Effect                      | Test                                    |
| --------------- | --------------------- | ---------------- | -------------------- | ------------ | -------------------------------- | --------------------------------------- |
| `ReturnRequest` | `PENDING`             | Approve          | `ADMIN`              | `APPROVED`   | `ReturnAuditLog` created         | `returns_state_machine.unit.test.ts`    |
| `ReturnRequest` | `PENDING`             | Reject           | `ADMIN` + reason     | `REJECTED`   | Terminal state                   | `def_rt_05_admin_returns_ui.test.tsx`   |
| `ReturnRequest` | `APPROVED`            | Start Processing | `ADMIN`              | `PROCESSING` | `ReturnAuditLog`                 | `returns_state_machine.unit.test.ts`    |
| `ReturnRequest` | `APPROVED`            | Reject           | `ADMIN` + reason     | `REJECTED`   | Terminal state                   | `returns_state_machine.unit.test.ts`    |
| `ReturnRequest` | `PROCESSING`          | Complete         | `ADMIN`              | `COMPLETED`  | Stock restored if `isResellable` | `returns_state_machine.unit.test.ts`    |
| `ReturnRequest` | `PROCESSING`          | Reject           | `ADMIN` + reason     | `REJECTED`   | Terminal state                   | `returns_state_machine.unit.test.ts`    |
| `Order`         | `PENDING`/`CONFIRMED` | Cancel           | Owner or `ADMIN`     | `CANCELLED`  | Stock restored inside Tx         | `b01_order_product_eligibility.test.ts` |
| `Payment`       | `UNPAID`              | VNPay Callback   | Valid HMAC signature | `PAID`       | Idempotent order payment sync    | `payment_security.test.ts`              |

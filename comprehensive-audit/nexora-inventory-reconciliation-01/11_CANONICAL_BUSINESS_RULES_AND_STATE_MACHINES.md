# 11 — CANONICAL BUSINESS RULES AND STATE MACHINES

- **Free-Shipping Threshold:** `500,000 VND` | **Canonical Hotline:** `1900 1234`.
- **Guest Cart Read-Only (`DEF-RT-16`):** `GET /api/v1/cart` never mutates `carts`.
- **Order State Machine:** `PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> DELIVERED` (`CANCELLED`, `RETURNED`).
- **Return State Machine:** `PENDING -> APPROVED | REJECTED -> PROCESSING -> COMPLETED` (7-day window from `deliveredAt`; stock restored only on `COMPLETED` when `isResellable = true`).

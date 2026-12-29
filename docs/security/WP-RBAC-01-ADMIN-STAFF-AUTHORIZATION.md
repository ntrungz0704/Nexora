# WP-RBAC-01 — ADMIN Read-Only & STAFF Operational Authorization Policy

- **Branch:** `feat/wp-rbac-01-admin-readonly`
- **Base:** `origin/main` @ `d9b7b6e`
- **Enforcement Layer:** Backend Express middleware (`apps/api/src/modules/admin/admin.routes.ts`)

## 1. Policy Implemented

- **ADMIN (Chủ cửa hàng):** Read-only across all `/api/v1/admin/*` resources (`GET`, `HEAD`, `OPTIONS` allowed; `POST`, `PUT`, `PATCH`, `DELETE` denied with HTTP `403 ADMIN_READ_ONLY`).
- **STAFF (Nhân viên vận hành):** Operational access to products, categories, brands, orders, inventory, coupons, flash sales, banners, posts, reviews, returns, and read-only customer lookup.
- **CUSTOMER / GUEST:** Denied (`403` / `401`) on all `/api/v1/admin/*` routes.

## 2. Unresolved Owner Decision (Account Provisioning & System Settings)

- Because `ADMIN` is strictly read-only and `STAFF` must never self-escalate privileges, `PATCH /users/:id/toggle`, `PATCH /users/:id/role`, and `PUT /settings` currently return `403` for both `ADMIN` (`ADMIN_READ_ONLY`) and `STAFF` (`FORBIDDEN`).
- **Owner Decision Needed:** Choose whether to exempt strictly `PUT /settings` and `PATCH /users/:id/{role,toggle}` for `ADMIN`, or introduce a separate CLI/offline operator mechanism.

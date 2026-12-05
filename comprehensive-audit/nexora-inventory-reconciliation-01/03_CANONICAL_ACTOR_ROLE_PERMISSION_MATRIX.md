# 03 — CANONICAL ACTOR, ROLE AND PERMISSION MATRIX

- **Actors/Roles:** `GUEST` (anonymous session via `x-guest-session-id`, not a DB role), `CUSTOMER`, `STAFF`, `ADMIN` (`UserRole` enum).
- **Enforcement:** Backend enforces `requireAuth(['ADMIN','STAFF'])` on `/api/v1/admin/*` (`admin.routes.ts:10`) and `requireAuth(['ADMIN'])` on `/users/:id/toggle` & `/users/:id/role` (`admin.routes.ts:74-75`). Ownership/IDOR checks verified on Cart, Orders, Addresses, Wishlist, and Returns.

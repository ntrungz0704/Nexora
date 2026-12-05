# 07 — ACTOR, ROLE & PERMISSION MATRIX

| Actor      | Auth Required | Catalog/Search   | Cart/Checkout                     | Profile/Reviews/Returns                                | Admin Portal (`/admin`)           | Return Transitions (`PATCH /admin/returns/:id/status`) |
| ---------- | ------------- | ---------------- | --------------------------------- | ------------------------------------------------------ | --------------------------------- | ------------------------------------------------------ |
| `GUEST`    | No            | Read active only | Read/Write own `guest_session_id` | Order track by code+phone only                         | Redirects to `/login` (`33a4f9b`) | Denied (`401`)                                         |
| `CUSTOMER` | Yes (JWT)     | Read active only | Read/Write own cart & orders      | Own profile/addresses/reviews/returns only (Anti-IDOR) | Blocked (`403` UI & API)          | Denied (`403`)                                         |
| `STAFF`    | Yes (JWT)     | Read             | Read                              | Own profile                                            | Allowed on shared tabs            | Read-only in `AdminReturnsTab` (`isAdmin=false`)       |
| `ADMIN`    | Yes (JWT)     | Full CRUD        | Full CRUD                         | Full moderation                                        | Full access                       | Full `ALLOWED_TRANSITIONS`                             |

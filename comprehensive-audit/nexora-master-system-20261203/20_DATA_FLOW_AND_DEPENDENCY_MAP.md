# 20 — DATA FLOW AND DEPENDENCY MAP

- **Frontend Data Flow:** User Action -> React Component -> TanStack Query / Mutation -> `apiClient` / Service -> Express Router -> Auth/RBAC Middleware -> Zod Validation -> Service -> Prisma Transaction -> MySQL -> Response Envelope (`{ success, data, error }`) -> Cache Invalidation (`useAuthQueryCacheSync`) -> UI Update.
- **Cross-Module Dependencies:**
  - `order` depends on `cart`, `catalog` (stock & active product status), `marketing` (coupon validation), `payment` (VNPay).
  - `profile` depends on `order` (`ReturnRequest`) and `catalog` (`Review`).
  - `admin` depends on all operational models (`Product`, `Order`, `ReturnRequest`, `InventoryLog`, `User`).
- **Coupling Risk:** `AdminDashboardPage.tsx` (`~6,585` lines) tightly couples 12 admin tabs; `AdminReturnsTab.tsx` was cleanly extracted as a modular child component (`DEF-RT-05`).

# 06 — ADMIN DASHBOARD REFACTOR PLAN

## Current Structure (`AdminDashboardPage.tsx` ~6,585 lines)

- Contains auth gate (`lines 1746+`), 12 React Query hooks (`summary`, `orders`, `products`, `categories`, `inventoryLogs`, `brands`, `coupons`, `flashSales`, `banners`, `posts`, `users`, `reviews`), `AdminReturnsTab` (`line 5104`, already modularized), and 13 inline tab views (`lines 2115-5280+`).

## Multi-Step Refactor Plan (Low Regression Risk)

1. **Step 1 (Extract Shared Helpers):** Move types, formatters, and shared UI (`AdminPagination`, `AdminQueryErrorBanner`) into `apps/web/src/features/admin/components/`.
2. **Step 2 (Extract Leaf Tabs via `React.lazy`):** Extract self-contained management tabs (`Settings`, `Reviews`, `Users`, `Posts`, `Banners`, `FlashSales`, `Coupons`, `Brands`, `Inventory`) matching the `AdminReturnsTab.tsx` pattern, preserving `AdminDashboardPage` query props.
3. **Step 3 (Extract Core Tabs & Charts):** Extract `DashboardOverviewTab`, `OrdersTab`, `ProductsTab`, `CategoriesTab`.
4. **Acceptance & Rollback:** Keep all `23/23` `DEF-RT-15` + `6/6` `DEF-RT-05` Vitest tests green after every step; each tab is extracted in its own isolated PR for clean `git revert`.

# 06 — FEATURE CATALOG

| Module    | Feature                 | Sub-feature                                       | Actor       | Status                  | Evidence                                                             |
| --------- | ----------------------- | ------------------------------------------------- | ----------- | ----------------------- | -------------------------------------------------------------------- |
| Auth      | Register & Login        | Email/password + JWT                              | Guest/All   | `IMPLEMENTED_VERIFIED`  | `auth.routes.ts`, `LoginPage.tsx`                                    |
| Auth      | Google SSO              | Disabled notice                                   | Guest       | `IMPLEMENTED_VERIFIED`  | `GoogleAuthUnavailableButton.tsx`, `def_rt_03`                       |
| Auth      | Password Reset          | Forgot + token reset                              | Guest       | `IMPLEMENTED_VERIFIED`  | `ResetPasswordFlow.test.tsx`, `auth_password_reset_security.test.ts` |
| Catalog   | Dynamic Sidebar         | API `sortOrder` + MegaMenu                        | Guest/All   | `IMPLEMENTED_VERIFIED`  | `CategorySidebar.tsx`, `def_rt_06`                                   |
| Catalog   | Product Grid            | Responsive 4/3/2 cols                             | Guest/All   | `IMPLEMENTED_VERIFIED`  | `style.css`, 8-viewport Browser QA                                   |
| Cart      | Guest Cart & Merge      | Auto-create `carts` + merge on login              | Guest/Cust  | `IMPLEMENTED_VERIFIED`  | `cart.routes.ts`, `m6_1_guest_cart_merge.test.tsx`                   |
| Checkout  | COD & VNPay             | Stock deduction + coupon                          | Guest/Cust  | `IMPLEMENTED_VERIFIED`  | `order.routes.ts`, `payment_security.test.ts`                        |
| Checkout  | VietQR                  | UI option without real gateway                    | Guest/Cust  | `PARTIALLY_IMPLEMENTED` | Only COD + VNPay verified on backend                                 |
| Returns   | Customer Returns        | `PENDING..COMPLETED` request                      | Customer    | `IMPLEMENTED_VERIFIED`  | `CustomerReturnsTab.tsx`, `m6_4`                                     |
| Returns   | Admin Returns UI        | List, detail, `ALLOWED_TRANSITIONS` (`DEF-RT-05`) | Admin       | `IMPLEMENTED_VERIFIED`  | `AdminReturnsTab.tsx`, `def_rt_05_admin_returns_ui.test.tsx`         |
| Admin     | Error Handling          | `DEF-RT-15` 12 queries + `--` KPI                 | Admin/Staff | `IMPLEMENTED_VERIFIED`  | `AdminDashboardPage.tsx`, `def_rt_15` (`23/23` PASS)                 |
| Static UI | Trade-in / Stores       | Informational UI pages                            | Guest/All   | `UI_ONLY`               | `TradeInPage.tsx`, `StoresPage.tsx`                                  |
| Future    | Warranty / SellerMargin | Serial warranty lookup, 6-tab P&L                 | Admin/Cust  | `DOCUMENTED_ONLY`       | Deferred / Future scope                                              |

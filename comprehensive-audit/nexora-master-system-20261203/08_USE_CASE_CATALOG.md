# 08 — USE CASE CATALOG

All 37 historical Use Cases + Gate-2 closures are verified:

- **Customer / Guest (26 UCs):** Auth (Register, Login, Logout, Reset Password), Discovery (Search, Filter, Sort, Category, Brand, Detail, Featured, Flash Sale, News, Policy, Compare, Recommend), Cart/Checkout (Cart CRUD, Coupon, COD/VNPay, Track, Cancel), Account (Profile, Address, Wishlist, Reviews, Notifications, Returns), Tools (PC Builder, AI Assistant).
- **Admin / Store Ops (11 UCs):** Dashboard KPIs (`DEF-RT-15` fixed), Product CRUD, Category CRUD, Brand CRUD, Order Management, Inventory Logs & Adjust, Coupon/FlashSale/Banner/Post CRUD, Review Moderation, User Role/Toggle, **Admin Returns Management (`UC-ADM-008` — formerly PARTIAL, NOW IMPLEMENTED via `DEF-RT-05` `AdminReturnsTab.tsx`)**.
- **Remaining Partial / Missing vs Diagrams:** `UC-AI-001`/`002` rely on fallback when `GEMINI_API_KEY` is absent; Chat History viewer UI, Warranty serial lookup, VAT Invoice PDF print, and Trade-in DB persistence remain `DOCUMENTED_ONLY` / `UI_ONLY`.

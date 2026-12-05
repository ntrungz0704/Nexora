# 01 — EXECUTIVE SUMMARY (NEXORA MASTER SYSTEM AUDIT)

- **Baseline Verified:** `main` & `origin/main` at `867da3bd648d07b5a3438165106e99a462183485`
- **Business Model:** Single-Vendor Hardware E-Commerce & Store Management System
- **Audit Scope:** Full read-only discovery across source code, Prisma schema, physical MySQL 8.4 DB (`27` tables, `847` rows), quality gates, and 8-viewport browser QA.
- **Status:** `DISCOVERY_COMPLETE` (`CONDITIONALLY READY` for production; ready with documented P2/P3 backlog and API test isolation checks).

## Executive Dashboard

| Domain                     |                    Verified Source Count | Status Summary                                                                                                                                                   |
| -------------------------- | ---------------------------------------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend Modules            |            12 (`apps/api/src/modules/*`) | `11` active HTTP routers + `email` service module                                                                                                                |
| Frontend Feature Folders   |           19 (`apps/web/src/features/*`) | Covers Storefront, Catalog, Cart, Checkout, Profile, Admin, AI, PC Builder                                                                                       |
| Frontend `<Route>` Entries | 83 (`apps/web/src/routes/AppRoutes.tsx`) | Includes canonical paths + Vietnamese/legacy aliases + `*` fallback                                                                                              |
| API Endpoints              |                    112 across 11 routers | Admin (`49`), Profile (`16`), Catalog (`8`+reviews), Marketing (`6`), Auth (`5`), Cart (`5`), Order (`5`), AI (`4`), Wishlist (`4`), System (`3`), Payment (`2`) |
| Prisma Schema              |        26 models, 11 enums, 8 migrations | Matches physical MySQL (`27` tables including `_prisma_migrations`)                                                                                              |
| Test Suite Files           |   40 (`21` API, `17` Web, `2` E2E specs) | `19/19` safe frontend/unit suites PASS (`198/198` tests); API DB integration suites not run against Business DB                                                  |

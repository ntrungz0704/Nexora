# 03 — REPOSITORY INVENTORY

| Component                    | Historical Baseline |                  Verified (`867da3bd`) | Location                                        |
| ---------------------------- | ------------------: | -------------------------------------: | ----------------------------------------------- |
| Frontend `<Route>` entries   |            28 pages |                   83 route definitions | `apps/web/src/routes/AppRoutes.tsx`             |
| Backend `.routes.ts` routers |                  11 |                                     11 | `apps/api/src/modules/*`                        |
| Backend modules              |                  12 |                         12 (+ `email`) | `apps/api/src/modules/*`                        |
| API endpoints                |                 107 |                                    112 | `apps/api/src/modules/*/*.routes.ts`            |
| Prisma models / enums        |             26 / 11 |                                26 / 11 | `prisma/schema.prisma`                          |
| MySQL physical tables        |                  27 |                                     27 | `nexora` MySQL 8.4                              |
| Prisma migrations            |                   8 |                                      8 | `prisma/migrations/` & `_prisma_migrations`     |
| Business DB rows             |         846 (total) |             847 (839 business + 8 mig) | `nexora` (`carts`: 32 -> 33 at `id=230`)        |
| Test files                   |           406 cases | 40 files (`21` API, `17` Web, `2` E2E) | `apps/api/tests`, `apps/web/tests`, `tests/e2e` |
| CI workflows                 |                   1 |                           1 (`ci.yml`) | `.github/workflows/ci.yml`                      |

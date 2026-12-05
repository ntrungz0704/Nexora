# NEXORA — FULL SYSTEM FORENSIC AUDIT (2026-12-03)

- **Baseline:** `main` & `origin/main` at `867da3bd648d07b5a3438165106e99a462183485`
- **Mode:** READ-ONLY Forensic Audit (zero source, DB, Docker, or Git mutations)

## 1. Repository Inventory (Verified)

- **Backend (`apps/api/src/modules/`):** 12 modules (`admin`, `ai`, `auth`, `cart`, `catalog`, `email`, `marketing`, `order`, `payment`, `profile`, `system`, `wishlist`), 21 test files (`apps/api/tests/`).
- **Frontend (`apps/web/src/features/`):** 19 feature folders, 18 test files (`apps/web/tests/`).
- **Database (`prisma/schema.prisma`):** 26 models + `_prisma_migrations` (27 physical tables), 9 migrations.
- **Quality Gates on `867da3bd`:** `npm run format:check` PASS, `npm run typecheck` PASS, `vitest` Gate-2 suites (`40/40` PASS), `npm run build -w @nexora/web` PASS (`428ms`).
- **Blocked:** Live Business DB read-only query & Browser E2E QA (`BLOCKED` — Docker Desktop / MySQL `3306` not running).

## 2. Comparison with 5 Uploaded Diagrams

1. **Image 1 (Customer Use Case):** Matches current codebase (`main`), including `[UI TĨNH]` (`Showroom`, `Thu cũ đổi mới`) and `[CHƯA LÀM]` (`Tra cứu bảo hành`, `Lịch sử AI chat`).
2. **Images 2 & 3 (Admin/Staff Use Case):**
   - **Updated since diagram was drawn:** `Quản lý đổi trả` is marked `[CHƯA CÓ TAB UI]` in the diagram, but **`DEF-RT-05` (`AdminReturnsTab.tsx`) is now IMPLEMENTED & MERGED in `main`**.
   - **Still accurate (`[CODE CHƯA LÀM]`):** `In hóa đơn VAT`, `NCC / PO / GRN / MWAC`, `SellerMargin 6 tab`, `39 quyền STAFF`, `Xuất CSV/XLSX`, `Audit Log UI`.
3. **Images 4 & 5 (ERD):** Matches `prisma/schema.prisma` (26 implemented models + `_prisma_migrations`) and accurately marks future/unimplemented tables (`suppliers`, `purchase_orders`, `goods_receipts`, `refunds`, `permissions`, etc.) as `[CODE CHƯA LÀM]`.

## 3. Release Readiness Conclusion

`CONDITIONALLY READY` — Codebase, Prettier, Typecheck, Build, and Gate-2 Unit/RTL tests (`40/40`) PASS on `main` (`867da3bd`); final live DB integrity & 8-viewport Browser QA remain `BLOCKED` until Docker/MySQL (`3306`) is started.

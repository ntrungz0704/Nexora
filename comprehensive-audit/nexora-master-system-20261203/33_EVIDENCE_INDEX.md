# 33 — EVIDENCE INDEX

- **Git Baseline Verified:** `main` & `origin/main` = `867da3bd648d07b5a3438165106e99a462183485`
- **Automated Quality Gates (`task-27198`, Exit Code `0`):**
  - `npm run lint`: PASS
  - `npm run typecheck`: PASS
  - `npx vitest run apps/web/tests apps/api/tests/returns_state_machine.unit.test.ts apps/api/tests/review_p2002_isolation.unit.test.ts`: **19 files, 198/198 PASS**
- **Read-Only MySQL Integrity (`db_ro_audit.mjs` & `wave4a_rd01_diff_846.mjs`):**
  - `nexora-mysql` (`27` tables, `847` rows, `0` orphans, `0` negative stock, `0` FLOAT/DOUBLE, `8/8` migrations synced, `carts.id = 230` traced to guest session `2026-12-03 04:56:05 UTC`).
- **Live Browser QA (`b9887c48-693c-48ec-a37b-79129e9098a1`):**
  - Verified `http://localhost:5173/` across `320`, `375`, `480`, `698`, `768`, `1024`, `1280`, `1440px`: `0px` page horizontal overflow, `4/3/2` product grid columns, full title/price visibility.
- **External Research (`search_web`, `2026-12-03`):**
  - PCPartPicker, Newegg PC Builder, Micro Center, Best Buy UX comparisons.

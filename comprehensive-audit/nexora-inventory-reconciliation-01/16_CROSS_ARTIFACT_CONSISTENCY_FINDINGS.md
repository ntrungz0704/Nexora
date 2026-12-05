# 16 — CROSS-ARTIFACT CONSISTENCY FINDINGS

1. **`FND-01` (Test File Count Discrepancy):** Inventory `scan.json` counted `48` files in test directories, whereas actual executable test/spec files (`*.test.ts/tsx`, `*.spec.ts`) total `44` (`417` `it/test` cases) + `4` setup/config files.
2. **`FND-02` (Frontend Static/UI-Only Pages):** `TradeInPage` (`/trade-in`) has UI routes without a dedicated backend `trade_in` Prisma table.
3. **`FND-03` (Admin Returns UI Gap):** `MOD-RET` backend API (`/api/v1/admin/returns*`) is `IMPLEMENTED` & `TEST_VERIFIED`, while Admin UI (`DEF-RT-05`) remains `OPEN`.
4. **`FND-04` (Playwright E2E Coverage Gap):** `9` smoke tests exist in `tests/e2e/`, not executed in WAVE-4A/RD-01 (`NOT_VERIFIED`).

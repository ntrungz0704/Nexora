# 29 — PRODUCT GAP ANALYSIS

| Gap ID   | Domain               | Current State (`867da3bd`)                                         | Desired State                                                            | Priority |
| -------- | -------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ | -------- |
| `GAP-01` | Navigation / Catalog | Hero sub-banner links to `/catalog` -> `NotFoundPage`              | Redirect `/catalog` -> `/search` or fix link                             | `P1`     |
| `GAP-02` | Engineering / Perf   | `AdminDashboardPage.tsx` `6,585` lines; JS chunk `1.23 MB`         | Lazy-load tabs + split admin sub-components                              | `P2`     |
| `GAP-03` | Mobile `320px` UI    | Compare button overlaps `-XX%` badge at `320x700`                  | Adjust badge/button offset below `360px`                                 | `P3`     |
| `GAP-04` | QA Automation        | Only Web/Unit run safely; API DB & E2E manual/isolated             | Automate isolated MySQL Test DB + Playwright in CI                       | `P1`     |
| `GAP-05` | After-Sales / Ops    | Return state machine complete; no serial warranty or refund ledger | Implement `Warranty` lookup & `Refund` / `PO / GRN / MWAC` when approved | `P2`     |
| `GAP-06` | Hardware UX          | PC Builder checks basic compatibility post-pick                    | Proactive incompatible part dimming & wattage calculator                 | `P3`     |

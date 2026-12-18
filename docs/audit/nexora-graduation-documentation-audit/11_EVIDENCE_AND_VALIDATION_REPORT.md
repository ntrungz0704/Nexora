# 11 — EVIDENCE AND VALIDATION REPORT

## 1. Source Evidence References

- **Repository Root:** `D:\02_Dự Án Phần Mềm\Nexora` (`main` @ `07b8ec91e86ab148d1665717cc319cdb00a214e5`)
- **Governance & Standards:** `AGENTS.md`, `GEMINI.md`, `README.md`, `FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md`, `docs/governance/PROJECT_CHARTER.md`, `docs/governance/PROJECT_SCOPE.md`, `docs/governance/DECISION_LOG.md`, `.github/workflows/ci.yml`
- **Database:** `prisma/schema.prisma` (26 models, 11 enums), `prisma/migrations/*` (8 migrations), `prisma/seed.ts`
- **Backend (`apps/api/src`):** `app.ts`, `routes/index.ts`, `config/swagger.ts`, `middleware/*`, and all 12 modules (`system`, `auth`, `email`, `profile`, `catalog`, `cart`, `wishlist`, `order`, `payment`, `marketing`, `ai`, `admin`)
- **Shared (`packages/shared`, `packages/config`):** `packages/config/src/index.ts`, `packages/shared/src/index.ts`, `packages/shared/src/personaScoring.ts`
- **Frontend (`apps/web/src`):** `app/App.tsx`, `app/providers.tsx`, `routes/AppRoutes.tsx`, `layouts/MainLayout.tsx`, `lib/*`, `services/*`, `features/*`
- **Tests:** 44 files, 433 `it`/`test` cases (`apps/api/tests`: 22 files / 247 cases; `apps/web/tests`: 18 files / 169 cases; `packages/shared/tests`: 2 files / 8 cases; `tests/e2e`: 2 files / 9 cases)
- **External Documents & Visuals:**
  - `c:\Users\ntrun\Downloads\xuanntt15_Website thương mại điện tử công nghệ Nexora_Website the Nexora Technology E-Commerce Platform.docx` (extracted: 1,863 lines, 100 media)
  - `c:\Users\ntrun\Downloads\Dự Án 1.docx` (extracted: 1,390 lines, 83 media)
  - 5 uploaded images: Customer Use Case diagram (x2), Staff Use Case diagram, Admin Use Case diagram, User Personas board (4 personas).

---

## 2. Unverified Claims & Audit Limitations

1. **Runtime Test Execution:** In accordance with the read-only audit scope, `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run test:e2e` were **not executed** during this session; test counts (44 files, 433 cases) were statically verified by scanning all test files.
2. **External URLs:** The Draw.io URL (`https://app.diagrams.net/...`) and Figma URL (`https://www.figma.com/design/tRLNLCBUJaFrxwTkdCgkYD/DATN?...`) were not directly fetched; diagram and persona analysis is grounded in the 5 uploaded PNG/JPG images and `docs/reports/BAO_CAO_DATN_NEXORA.md`.
3. **DOCX Visuals:** Embedded images inside the two `.docx` files (100 in `xuanntt15_...docx`, 83 in `Dự Án 1.docx`) were counted via `word/media/*` rather than individually OCR'd, as the text extraction already confirmed TTO.SH LMS content throughout Sections 2–8.
4. **Team Member Details (`Section 1.2`):**
   - Student ID discrepancy for **Nguyễn Minh Hiếu**: `PS47348` (DOCX cover) vs `PS47378` (DOCX Section 1.2, `Dự Án 1.docx`, `BAO_CAO_DATN_NEXORA.md`).
   - Individual task assignments for 4 of 5 members are missing/incomplete in `xuanntt15_...docx` and marked `[Chờ Project Owner xác nhận]`.
5. **Customer Research:** No real user interviews or survey datasets exist in the repository; the 4 UX personas are treated as design personas / reasonable business inferences.

---

## 3. Stage A Validation Checklist

- [x] Full repository inspected (root, `apps/api`, `apps/web`, `packages/*`, `prisma/`, `tests/`, `docs/`).
- [x] All claims backed by exact file paths, schema models, routes, or uploaded artifacts.
- [x] Zero source code, Prisma schema, migrations, existing docs, or original `.docx` modified.
- [x] All 12 deliverables created under `docs/audit/nexora-graduation-documentation-audit/`.
- [x] Replacement content for Sections `1.2`, `2.1`, and `2.2` completed in Vietnamese academic style, free of TTO.SH contamination.

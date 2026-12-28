# WP-CLEAN-01 — Full Repository Audit

- **Branch:** `chore/wp-clean-01-repository-cleanup`
- **Baseline:** `origin/main` @ `d9b7b6e` (2026-12-28)
- **Project Identity:** Single-Vendor Hardware E-Commerce & Store Management System (NOT a Marketplace)
- **Official Account Roles:** `CUSTOMER`, `STAFF`, `ADMIN` (`GUEST` = unauthenticated visitor)

## Findings Summary

| Finding ID | Category | Location | Evidence | Dependency Impact | Risk | Recommendation | Verification |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| `CLN-01` | Code (FE) | `apps/web/src/features/storefront/ProductCatalogSection.tsx` | `pcProducts` used `.includes('pc')`, falsely matching `PCIe` SSDs and non-PC hardware inside **PC Gaming & Đồng Bộ**. | Storefront Home slider | Low | Consolidate / Fix | Fixed on `chore/wp-clean-01-repository-cleanup` |
| `CLN-02` | Naming / DB | `prisma/seed_techpilot_full.ts` | Legacy TechPilot filename remained in `prisma/`. | `package.json` seed script | Low | Rename | Already renamed to `prisma/seed_nexora_full.ts` in `d9b7b6e` |
| `CLN-03` | Auth / Domain | `prisma/seed.ts`, `apps/api/src/modules/email/email.service.ts` | Legacy `@nexora.local` seed/sender domains. | Seed & Email | Low | Update | Already migrated to `@nexora.io.vn` in `48745a1` & `dc7c735` |
| `CLN-04` | Docs / Git | `docs/database/use-case*.drawio`, `docs/architecture/wp-doc-arch-01/` | Untracked draft diagram files present in local workspace. | Documentation only | Low | Keep (Pending Owner Review) | Preserved untouched |
| `CLN-05` | Git / Cross-branch | `origin/kim` (`547d627`) | Contains 28 changed files including 5 new Prisma migrations. | Database Schema | High | `OWNER_APPROVAL_REQUIRED` | Deliberately NOT merged |
| `CLN-06` | Code (FE) | `apps/web/src/features/auth/GoogleAuthUnavailableButton.tsx` | Kept as graceful fallback when `VITE_GOOGLE_CLIENT_ID` is unset. | `GoogleLoginButton.tsx` | Low | `KEEP` (D6 Necessary) | Verified import in `GoogleLoginButton.tsx` |
| `CLN-07` | DB / Migrations | `prisma/migrations/*` | Historical applied migrations must never be rewritten or deleted. | MySQL 8.4 Schema | Critical | `KEEP` | Protected per WP-CLEAN-01 Section 3.4 |

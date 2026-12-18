# 08 — EXISTING DOCUMENTATION AUDIT (DOCX & REPO DOCS)

## 1. Graduation DOCX Audit (`xuanntt15_...docx`)

- **File:** `c:\Users\ntrun\Downloads\xuanntt15_Website thương mại điện tử công nghệ Nexora_Website the Nexora Technology E-Commerce Platform.docx`
- **Stats:** 1,863 extracted paragraphs/table lines, 100 embedded media assets.

| Section / Page Area | Extracted Content | Actual Nexora Evidence | Conflict / Deficiency | Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Cover (lines 4–22)** | FPT Polytechnic, `Nexora`, GVHD Nguyễn Thị Thanh Xuân, 5 members: `PS47261` Trung, `PS47348` Hiếu, `PS47346` Đình, `PS47376` Kim, `PS47318` Phúc. | `BAO_CAO_DATN_NEXORA.md` & `Dự Án 1.docx` list Hiếu as `PS47378`. | **MSSV conflict** (`PS47348` vs `PS47378`) + future date `04/01/2027`. | Confirm exact MSSV with Project Owner. |
| **1.1 Giới thiệu dự án (lines 33–40)** | Describes Nexora Single-Vendor Hardware E-Commerce, PC Builder, AI, Backoffice, React 19 / Express / Prisma / MySQL 8.4. | Matches `README.md` & codebase, except mentions `SellerMargin` / `RMA` without noting `SellerMargin` is unimplemented. | Minor overstatement on `SellerMargin`. | Clarify `SellerMargin` as planned/future in later revision. |
| **1.2 Ban dự án (lines 41–48)** | Table with 5 rows; 4 rows have incomplete/blank roles (`"Thực thiện viết t -"`, `"-"`, `"-"`, `"-"`); Hiếu listed as `PS47378`. | `AGENTS.md`, `DECISION_LOG.md` (`DEC-010`), `.github/CODEOWNERS` confirm 5 members & Git branches (`trung`, `hieu`, `dinh`, `kim`, `phuc`). | Missing actual task assignments; MSSV conflict (`PS47348` vs `PS47378`). | **Rewritten in `09_REWRITTEN_SECTIONS_1_2_TO_2_2.md`** with `[Chờ Project Owner xác nhận]` placeholders. |
| **2.1 Yêu cầu khách hàng (lines 51–138)** | **100% TTO.SH LMS:** Học viên, mua khóa học, tạo lộ trình học, không tua video, bài tập code Monaco, chứng chỉ PDF, Giảng viên, Bộ phận Quản lý khóa học/Marketing/Kế toán. | Nexora is a Single-Vendor Hardware E-Commerce Store (`GUEST`, `CUSTOMER`, `STAFF`, `ADMIN`). | **Critical Domain Contamination (Irrelevant).** | **Completely rewritten in `09_REWRITTEN_SECTIONS_1_2_TO_2_2.md`**. |
| **2.2 Các tính năng của TTO.SH (lines 139–519)** | Heading still says `2.2 CÁC TÍNH NĂNG CỦA TTO.SH`. Describes Google/Facebook/Zalo/SMS OTP auth, LMS, Quiz/Code, Certificate, Instructor Chat, Accountant. | Nexora implements Email/Password auth, Catalog, PC Builder, AI Chatbot/Survey/Compare, Cart/Merge, Checkout/VNPay, Order Tracking, Reviews, Returns, Admin. | **Critical Domain Contamination (Irrelevant).** | **Completely rewritten in `09_REWRITTEN_SECTIONS_1_2_TO_2_2.md`**. |
| **2.3 Kế hoạch dự án (lines 520–561)** | Dates `08/09/2024 – 16/11/2024`, unknown names (`Tuấn`, `Tâm`, `Thảo`, `Thành`, `Lam`, `Thuận`), PostgreSQL + Laravel + Next.js + Railway. | Nexora uses Nov 2026+ dates, MySQL 8.4 + Express + React/Vite, 5 Nexora members. | **Completely Irrelevant (TTO.SH).** | Replace in Phase 2 revision. |
| **Phần 3 Phân tích hiện trạng (lines 562–568)** | SWOT for online programming courses (`F8`, `Udemy`, `Codecademy`). | Hardware retail market (`GearVN`, `Phong Vũ` in `Dự Án 1.docx`). | **Completely Irrelevant (TTO.SH).** | Replace in Phase 2 revision. |
| **Phần 4 Thiết kế hệ thống (lines 569–1150)** | TTO.SH Use Cases (Course/Instructor/Marketing/Accountant) + ULID PostgreSQL ERD (`Courses`, `Chapters`, `Documents`, `Enrollments`, `Reminders`, `Codes`). | Nexora has 26 Prisma MySQL models + uploaded Customer/Staff/Admin Use Case diagrams. | **Completely Irrelevant (TTO.SH).** | Replace with `04_USE_CASE_ANALYSIS`, `05_LOGICAL_ERD`, `06_PHYSICAL_ERD`. |
| **Phần 5–8 (lines 1151–1863)** | Next.js + Laravel + PostgreSQL + Railway, TTO.SH Figma (`short.f8team.dev`), 94+ TTO.SH test cases, `tto-six.vercel.app`, hotline `0907578881`. | Nexora Figma (`DATN`), 44 automated test files (433 cases), Docker + MySQL 8.4. | **Completely Irrelevant (TTO.SH).** | Replace in Phase 2 revision. |

---

## 2. Reference Baseline DOCX (`Dự Án 1.docx`)

- **Content:** TechPilot (PHP 8 MVC + MySQL, FPT Polytechnic, 02/08/2026, GVHD Lê Phát Hiện, 4 members: Trung `PS47261`, Hiếu `PS47378`, Kim `PS47376`, Đình `PS47346`).
- **Value for Nexora:** Contains valid hardware retail competitor analysis (GearVN, Phong Vũ) and AI/hardware problem statements, **but** represents the legacy PHP 8 MVC TechPilot system (no Single-Vendor `STAFF` governance, no React/Express/Prisma, no RMA `return_requests`).

---

## 3. Repository Documentation Consistency Matrix

| File Path | Section / Claim | Actual Codebase Evidence | Conflict / Deficiency | Recommended Correction |
| :--- | :--- | :--- | :--- | :--- |
| `docs/database/ERD.md` & `DATA_DICTIONARY.md` | Only 3 tables (`users`, `store_settings`, `audit_logs`); 23 others marked `DRAFT`. | `prisma/schema.prisma` has **26 models, 11 enums, 8 migrations**. | Severely outdated (2026-11-18). | Update from `05_LOGICAL_ERD.md` & `06_PHYSICAL_ERD.md`. |
| `docs/15-final-project-handover/09_DATABASE_SCHEMA_AND_ERD.md` | 24 models, 9 enums, 4 migrations (2026-11-22). | Now **26 models, 11 enums, 8 migrations** (missing `Review` moderation & `Return*` models). | Slightly outdated. | Sync with migrations 5–8. |
| `NEXORA_COMPLETE_REPOSITORY_INVENTORY.md` | "20 Models, 8 Migrations, 20 test files, 257 passing tests". | **26 models, 8 migrations, 44 test files (433 cases)**. | Outdated counts. | Update metrics. |
| `docs/reports/BAO_CAO_DATN_NEXORA.md` | Claims "phân tích lợi nhuận SellerMargin", "41 file test". | `SellerMargin` is **not implemented**; 44 test files exist. | Overstates `SellerMargin` implementation. | Mark `SellerMargin` as Planned / Future Scope. |
| `FUTURE_STAFF_SCOPE_AND_GOVERNANCE.md` | Prohibits `STAFF` dashboard/routes in M6. | `admin.routes.ts` allows `STAFF` on most `/admin/*` endpoints; `AdminReturnsTab` gives `STAFF` read-only view. | Governance doc vs shared `/admin/*` route access. | Clarify that dedicated `STAFF` portal is deferred, while backend shares `/admin/*` with `ADMIN`. |

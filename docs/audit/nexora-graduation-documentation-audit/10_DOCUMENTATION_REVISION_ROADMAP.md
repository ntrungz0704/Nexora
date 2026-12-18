# 10 — DOCUMENTATION REVISION ROADMAP (STAGE B)

After Project Owner approves Stage A, remaining sections of `xuanntt15_...docx` must be reconstructed in the following dependency order (preserving original DOCX as backup and working on a dedicated branch):

| Priority | DOCX Section | Current Issue | Source Audit Deliverable to Use | Dependencies |
| :-: | :--- | :--- | :--- | :--- |
| **P0** | **Cover & 1.2 Ban dự án** | MSSV conflict (`PS47348` vs `PS47378`), incomplete member tasks, future date `04/01/2027` | `09_REWRITTEN_SECTIONS_1_2_TO_2_2.md` | Project Owner confirmation of MSSV & member roles |
| **P0** | **2.1 & 2.2 (Customer Req & Features)** | 100% TTO.SH LMS content | `09_REWRITTEN_SECTIONS_1_2_TO_2_2.md` | Approved Stage A |
| **P1** | **1.1 Giới thiệu dự án** | Claims `SellerMargin` without noting future status | `00_EXECUTIVE_SUMMARY.md`, `02_BUSINESS_DOMAIN_ANALYSIS.md` | — |
| **P1** | **2.3 Kế hoạch dự án** | 2024 dates, TTO.SH team names, Laravel/PostgreSQL tasks | `DECISION_LOG.md`, `ROADMAP.md`, Git history | Team milestone dates confirmation |
| **P1** | **Phần 3 Phân tích hiện trạng** | SWOT for online coding courses | `02_BUSINESS_DOMAIN_ANALYSIS.md`, `03_CUSTOMER_PAIN_POINTS.md`, `Dự Án 1.docx` (GearVN/Phong Vũ) | — |
| **P1** | **Phần 4 Thiết kế hệ thống (4.1–4.4)** | TTO.SH Use Cases + ULID PostgreSQL ERD | `04_USE_CASE_ANALYSIS.md`, `05_LOGICAL_ERD.md`, `06_PHYSICAL_ERD.md` | Uploaded Use Case PNGs / Draw.io |
| **P2** | **Phần 5 Thiết kế giao diện & Công nghệ** | Next.js + Laravel + PostgreSQL + TTO.SH Figma | `01_REPOSITORY_INVENTORY.md`, Figma `DATN` screenshots | Figma export/screenshots |
| **P2** | **Phần 6 Kiểm thử phần mềm** | 94+ TTO.SH LMS manual test cases | `01_REPOSITORY_INVENTORY.md` (44 test files, 433 cases) + CI results | Optional live test run in Stage B |
| **P3** | **Phần 7 & 8 Triển khai, HDSD & Kết luận** | `tto-six.vercel.app`, Instructor/Accountant guides | `docker-compose.yml`, `README.md`, `01_REPOSITORY_INVENTORY.md` | — |

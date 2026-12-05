# 04 — TEST DB RECOVERY ASSESSMENT

- **Status:** `BLOCKED` (Docker Desktop daemon is not running; no containers active).
- **Safe Recovery Plan (Requires Owner Approval):**
  1. Ensure XAMPP MySQL (`3306`) is stopped.
  2. Start Docker Desktop.
  3. Start an isolated `nexora-mysql-test` container on port `3307` with its own dedicated volume (never sharing `nexora-mysql`'s `3306` volume).
  4. Point API runtime to `TEST_DATABASE_URL` (`127.0.0.1:3307/nexora_test`), run Prisma migrations on `nexora_test`, and rebuild `nexora-web` from `eddd426`.
- **Rollback:** `docker stop nexora-mysql-test && docker rm nexora-mysql-test` (leaves Business DB `3306` completely untouched).

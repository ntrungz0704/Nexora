# 03 — MYSQL AND DATABASE IDENTITY

- **Business DB (`DATABASE_URL` in `.env`):** `mysql://[REDACTED]@127.0.0.1:3306/nexora` (currently offline — Docker daemon not running).
- **Test DB (`TEST_DATABASE_URL` in `.env`):** `mysql://[REDACTED]@127.0.0.1:3307/nexora_test` (currently offline — no container listening on `3307`).
- **Isolation:** Completely separate port (`3307` vs `3306`) and database name (`nexora_test` vs `nexora`).

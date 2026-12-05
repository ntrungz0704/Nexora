# 02 — DOCKER AND PORT DIAGNOSTICS

- **Docker Desktop Daemon:** Not running (`open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`).
- **Windows Ports (`3306`, `3307`, `3000`, `5173`):** `0` listening processes (`Get-NetTCPConnection -State Listen` returned empty).
- **Historical Context:** Previously, XAMPP `mysqld.exe` occupied port `3306`, causing `nexora-mysql` to restart and `nexora-api` (`3000`) to return HTTP `500`, while `nexora-web` (`5173`) served the pre-PR#2 build.

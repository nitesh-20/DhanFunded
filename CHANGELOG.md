# Changelog

All notable changes to **DhanFunded** are documented in this file. This project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0-beta.3] - 2026-12-25 (Phase 3 — Redis/BullMQ, Simulator & GitHub Sync)

### Added
- Connected local Redis (`127.0.0.1:6379`) and BullMQ durable queue worker (`apps/worker/src/index.ts`) with exponential backoff retries (`attempts: 3`) and verified live job completion.
- Added admin-only Sandbox Trading Simulator API (`POST /api/v1/admin/accounts/:id/simulate`) and UI tab in `/admin` supporting profitable/losing trades, floating loss breach, daily DD breach, max DD breach, daily UTC reset, and reinstatement — strictly blocked (`403`) in production mode.
- Added security & simulator regression assertions in `apps/api/src/app.controller.test.ts`.
- Saved real Playwright screenshots under `docs/screenshots/` and embedded them in `README.md`.
- Pushed `main`, `develop`, `.github/workflows/ci.yml`, and release tags to private GitHub repository `https://github.com/nitesh-20/DhanFunded`.

## [1.0.0-beta.2] - 2026-12-25 (Phase 2 — Audit, Next 15.5.31 & Full API/RBAC)
- Upgraded `next` to patched `15.5.31`, added 6-tier boundary tests, expanded NestJS API & RBAC, initialized local PostgreSQL DB, and wired frontend API client.

## [1.0.0-beta.1] - 2026-12-25 (Verified Sandbox Platform)
- Initial monorepo, custom SVG branding, public site, checkout, dashboard, admin panel, Prisma schema, risk engine, MT5 sandbox adapter, Docker Compose, and CI workflow.

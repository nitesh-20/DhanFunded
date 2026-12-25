# Changelog

All notable changes to **DhanFunded** are documented in this file. This project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0-beta.2] - 2026-12-25 (Phase 2 Audit & Live Integration)

### Added
- `docs/FULL_SYSTEM_AUDIT.md` documenting findings across security, persistence, API, UI, and testing.
- Exhaustive 6-tier boundary test matrix in `packages/risk-engine/src/tiers.test.ts` (`$1,500`–`$100,000` at `limit - 0.01`, exact limit, and `limit + 0.01`).
- Expanded NestJS API (`apps/api/src/app.controller.ts`): `/auth/register`, `/auth/login`, `/auth/me`, `/orders/:id/sandbox-pay`, `/accounts/:id/credentials` (RBAC-protected decryption), `/ledger` (double-entry balance check), `/support/tickets`, and RBAC-protected `/admin/*` endpoints.
- End-to-end API integration test (`apps/api/src/app.controller.test.ts`).
- Typed frontend API client (`apps/web/src/lib/api.ts`) wired into `/login`, `/register`, `/checkout`, `/dashboard`, and `/contact`.
- Local PostgreSQL `dhanfunded` database synced via Prisma and seeded with sandbox catalog, roles, coupon (`LAUNCH10`), and ledger accounts.

### Security
- Upgraded `next` from `15.1.6` to patched `15.5.31` (resolving `CVE-2025-66478`).
- Added `apps/web/next-env.d.ts` to `.gitignore`.

## [1.0.0-beta.1] - 2026-12-25 (Verified Sandbox Platform)
- Initial monorepo, branding, public site, dashboard, admin panel, Prisma schema, risk engine, MT5 sandbox adapter, API, worker, Docker Compose, and CI workflow.

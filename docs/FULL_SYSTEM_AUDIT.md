# DhanFunded — Phase 2 Full System Audit

> **Audit Date:** 2026-12-25  
> **Repository:** `https://github.com/nitesh-20/DhanFunded` (Private)  
> **Environment:** Sandbox (`DHANFUNDED_MODE=sandbox`)

## 1. Executive Summary

This audit inspects every application, package, database model, API endpoint, UI flow, and security control in the DhanFunded monorepo. The Phase 1 foundation compiled and passed initial unit tests, **however** several critical gaps between the Phase 1 prototype and a fully integrated sandbox platform were identified and are being resolved in Phase 2.

## 2. Findings & Remediation Plan

| # | Area | Severity | Finding | Remediation |
|---|---|---|---|---|
| 1 | Security / Dependencies | **Critical** | `next@15.1.6` flagged for `CVE-2025-66478` | Upgrade to patched `next@15.5.31` |
| 2 | Database Persistence | **High** | Local `dhanfunded` PostgreSQL database was not yet created/migrated/seeded | Create `dhanfunded` DB, run `prisma generate`, `prisma db push`, `prisma db seed` |
| 3 | Backend API (`apps/api`) | **High** | Missing user auth (`/auth/register`, `/auth/login`, `/auth/me`), admin endpoints (`/admin/overview`, `/admin/users`, `/admin/payouts/:id/approve`, `/admin/payouts/:id/reject`), ticket endpoints (`/support/tickets`), affiliate endpoints, and double-entry ledger audit records | Implement full sandbox REST endpoints with RBAC checks, scrypt password hashing, signed session tokens, and audit logging |
| 4 | Frontend-to-API Wiring | **High** | `/checkout`, `/dashboard`, `/admin`, `/login`, `/register`, and `/contact` used local React state instead of calling `apps/api` | Create typed API client (`apps/web/src/lib/api.ts`) and wire every form and dashboard view to live API endpoints with graceful sandbox fallbacks and real loading/error states |
| 5 | Risk Engine Coverage | **Medium** | Initial Vitest suite tested only `$10,000` tier (8 tests); did not exhaustively verify all 6 tiers at `limit - 0.01`, `exact limit`, and `limit + 0.01` | Add exhaustive boundary test matrix for `$1,500`, `$5,000`, `$10,000`, `$25,000`, `$50,000`, and `$100,000` |
| 6 | GitHub Hygiene | **Medium** | `apps/web/next-env.d.ts` left untracked | Add to `.gitignore` |
| 7 | GitHub Repository | **Resolved** | Remote repo was blocked on `gh auth login` in Phase 1 | Authenticated as `nitesh-20`; private repo `nitesh-20/DhanFunded` created and pushed |
| 8 | Visual / UX Polish | **Medium** | Public site and dashboards lacked browser-verified screenshot audit across 1440/1280/768/390 viewports | Start live servers and perform full browser inspection across desktop, laptop, tablet, and mobile |
| 9 | Redis / BullMQ | **Low** | `redis-server` not installed locally and Docker daemon stopped | Keep worker runnable in sandbox heartbeat mode; document Redis activation for async BullMQ queues |
| 10 | Live Commercial Integrations | **External** | Live Stripe/Razorpay, live MT5 Manager API, and legal counsel review require external approvals | Keep `ENABLE_LIVE_PAYMENTS`, `ENABLE_LIVE_MT5_PROVISIONING`, `ENABLE_LIVE_PAYOUTS` strictly `false` |

## 3. Verified Non-Placeholder Principles

- No fake trader counts, payout totals, review ratings, or regulatory claims.
- Every simulated account and chart preview is explicitly labeled **Sandbox / Demonstration Data**.
- Risk calculations use `decimal.js` strictly — never IEEE-754 floating-point math.
- All live financial/brokerage execution remains gated off by default.

# DhanFunded — Development Progress Tracker

> **Last Updated:** 2026-12-25  
> **Current Phase:** Sandbox Platform Verified (`v1.0.0-beta.1` local tag)  
> **Environment Mode:** Sandbox (live payments, live MT5 provisioning, and live payouts disabled)

## Status Summary

| Module | Status | Verification |
|---|---|---|
| Local Git Repo, Branches (`main`, `develop`) & Docs | Completed | Clean Conventional Commits; ready to push once `gh auth login` completes |
| GitHub Remote Repository (`DhanFunded`, Private) | Blocked on Auth | `gh` CLI (`2.108.0`) installed; run `gh auth login` to authorize and push |
| Monorepo Scaffold & CI/CD (`.github/workflows/ci.yml`) | Completed | `npm install` + `docker-compose.yml` ready |
| Custom SVG Branding (`DhanFundedLogo`, `icon.svg`) | Completed | Geometric blue `D` + candlestick mark with Framer Motion reveal |
| Public Website & Legal Pages (Next.js App Router) | Completed | 21/21 pages built & prerendered cleanly |
| Prisma Schema & Sandbox Seed (`@dhanfunded/database`) | Completed | 30+ normalized models; `prisma validate` passed |
| Deterministic Risk Engine (`@dhanfunded/risk-engine`) | Completed | `decimal.js` arithmetic; 8/8 Vitest tests passed |
| MT5 Integration Interface & Sandbox Adapter | Completed | Labeled simulated adapter; 2/2 Vitest tests passed |
| NestJS REST API & Security Helpers (`apps/api`) | Completed | AES-256-GCM, scrypt, HMAC webhook verification; 3/3 Vitest tests passed |
| Background Worker (`apps/worker`) | Completed | Built & typechecked cleanly |
| Interactive Checkout Flow (`/checkout`) | Completed | Tier selector, `LAUNCH10` coupon, sandbox order confirmation |
| Trader Dashboard (`/dashboard`) | Completed | Sidebar, KPI cards, Recharts equity/PnL charts, risk bars, credential reveal, payout simulator |
| Admin Control Panel (`/admin`) | Completed | Overview gates, product/rule config table, payout queue, audit log view |

## Verification Results (Verified 2026-12-25)

- `prisma validate`: **PASSED**
- `npm run typecheck`: **PASSED** (all 6 TypeScript workspaces)
- `npm run test`: **PASSED** (13/13 unit tests across 3 test suites)
- `npm run build`: **PASSED** (all packages, NestJS API, worker, and 21/21 Next.js routes)

## Known Limitations & External Dependencies

1. **GitHub Authentication:** `gh auth login` has not yet been completed interactively, so the private remote repo has not been created or pushed.
2. **Next.js Security Advisory:** `npm install` warned about `next@15.1.6` (`CVE-2025-66478`); upgrade to a patched Next.js 15 release before any public deployment.
3. **Live Payment Providers:** Stripe / Razorpay merchant approval required before enabling `ENABLE_LIVE_PAYMENTS=true`.
4. **Live MT5 Manager API:** Licensed broker / Manager API credentials required before enabling `ENABLE_LIVE_MT5_PROVISIONING=true`.
5. **Database & Queue Runtime:** Start PostgreSQL & Redis via `docker compose up -d postgres redis` and run `npm run db:push && npm run db:seed` for full persistence.
6. **Legal Review:** All `/legal/*` documents are draft templates requiring qualified legal review before commercial launch.

# DhanFunded — Development Progress Tracker

> **Last Updated:** 2026-12-25  
> **Current Phase:** Phase 1 — Repository Setup, Architecture & Design System  
> **Environment Mode:** Sandbox (live payments, live MT5 provisioning, and live payouts disabled)

## Status Summary

| Module | Status | Notes |
|---|---|---|
| Git & Repository Setup | In Progress | Local repo initialized; awaiting GitHub CLI authentication (`gh auth login`) to create private `DhanFunded` remote repo |
| Design System & Custom SVG Branding | Pending | Planned next |
| Public Website & Animations | Pending | Planned |
| Database Schema (Prisma + PostgreSQL) | Pending | Planned |
| Authentication & RBAC | Pending | Planned |
| Risk Engine (`decimal.js`) | Pending | Planned |
| Trading Integration (MT5 Interface + Sandbox Adapter) | Pending | Planned |
| Checkout & Payment Infrastructure (Sandbox + Stripe/Razorpay abstractions) | Pending | Planned |
| Trader Dashboard & Analytics | Pending | Planned |
| Payout & Double-Entry Ledger System | Pending | Planned |
| Admin Panel | Pending | Planned |
| Affiliate, Notification & Support Systems | Pending | Planned |
| CI/CD, Automated Tests & Verification | Pending | Planned |

## External Dependencies & Blockers

1. **GitHub Authentication:** `gh` CLI is installed (`2.108.0`), but not yet logged into GitHub. Required to create private repository `DhanFunded` and push commits.
2. **Payment Providers (Production):** Stripe / Razorpay merchant approval for proprietary trading category required before enabling `ENABLE_LIVE_PAYMENTS=true`.
3. **MT5 Manager API (Production):** Licensed broker or authorized MetaTrader 5 Manager API credentials required before enabling `ENABLE_LIVE_MT5_PROVISIONING=true`.
4. **Email / S3 (Production):** Transactional email (Resend/SES) and private encrypted S3 bucket for KYC documents required before production launch.

## Technical Decisions

Recorded in [docs/DECISIONS.md](docs/DECISIONS.md).

## Commit Log Highlights

- Repository initialization pending push to GitHub.

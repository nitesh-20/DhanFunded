# DhanFunded — Deployment Guide

## Environments

- **Local Development / Sandbox:** Docker Compose (`postgres`, `redis`) + local Next.js/NestJS dev servers (`DHANFUNDED_MODE=sandbox`).
- **Staging (Sandbox):** Vercel (`apps/web`) + Cloud Run / Railway / AWS ECS (`apps/api`, `apps/worker`) + managed PostgreSQL & Redis.
- **Production:** Same topology with separate secrets, private encrypted S3 bucket, approved payment & MT5 credentials, and live feature flags enabled only after sign-off.

## Required Environment Variables

See `.env.example` for the complete list. Key production requirements:
- `DATABASE_URL` (managed PostgreSQL with SSL)
- `REDIS_URL` (managed Redis with TLS/AUTH)
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_COOKIE_SECRET` (cryptographically random 64+ chars)
- `ENCRYPTION_KEY_HEX` (64-char hex key for AES-256-GCM trading credential encryption)
- Payment provider secrets (`STRIPE_*` or `RAZORPAY_*`)
- Authorized MT5 Manager API credentials (`MT5_MANAGER_API_URL`, `MT5_MANAGER_API_KEY`)
- Email & S3 storage credentials

## Docker Compose (Local)

```bash
cp .env.example .env
docker compose up -d
```

## Database Migrations

```bash
npm run db:generate
npm run db:migrate:deploy
```

## Pre-Launch Gate

Do **not** set `ENABLE_LIVE_PAYMENTS=true`, `ENABLE_LIVE_MT5_PROVISIONING=true`, or `ENABLE_LIVE_PAYOUTS=true` until every item in [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md) is checked off.

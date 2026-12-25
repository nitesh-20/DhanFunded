# DhanFunded — System Architecture

## Overview

DhanFunded is architected as a modular TypeScript monorepo separating the public & authenticated web experience, REST/WebSocket API, background worker processing, and deterministic domain packages.

```text
Browser / Trader / Admin
        │
        ▼
  apps/web (Next.js App Router)
        │  HTTPS / HTTP-only Cookies / WebSockets
        ▼
  apps/api (NestJS REST API + OpenAPI)
        ├── packages/database (Prisma + PostgreSQL)
        ├── packages/risk-engine (decimal.js deterministic rules)
        ├── packages/trading-integrations (MT5 interface + sandbox adapter)
        ├── packages/types (shared schemas & DTOs)
        └── Redis (cache, distributed locks, BullMQ queues)
                │
                ▼
          apps/worker (BullMQ)
            ├── Provisioning jobs
            ├── Periodic risk reconciliation
            └── Transactional email dispatch
```

## Core Principles

1. **Single Funding Model (`Dhan Instant`):** No evaluation phases or profit targets; all rules are stored as immutable `TradingRuleVersion` snapshots at purchase time.
2. **Deterministic Financial & Risk Math:** All monetary, ledger, drawdown, and payout calculations use `decimal.js` — never IEEE-754 floating point.
3. **Provider-Independent Integrations:** Payments (`PaymentProvider`) and trading platforms (`TradingPlatformAdapter`) sit behind strict TypeScript interfaces with clearly labeled sandbox adapters for local development and testing.
4. **Immutable Double-Entry Ledger:** Every confirmed purchase, refund, payout reservation, payout completion, and affiliate commission records balanced debit/credit entries in `LedgerEntry`.
5. **Sandbox-First Safety:** Feature flags (`ENABLE_LIVE_PAYMENTS`, `ENABLE_LIVE_MT5_PROVISIONING`, `ENABLE_LIVE_PAYOUTS`) default to `false`.

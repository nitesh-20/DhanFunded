# DhanFunded

**Your Skill. Our Capital. Your Freedom.**

DhanFunded is a modern, transparent, technology-driven **Instant Funding** proprietary trading platform featuring automated deterministic risk management, provider-independent trading account provisioning, double-entry financial ledger infrastructure, and a complete trader & admin portal.

> **Environment Notice:** This repository runs in **Sandbox Mode** by default. Live payments, live MetaTrader 5 (MT5) Manager API provisioning, and live payouts remain disabled until authorized credentials, commercial approvals, and legal/compliance reviews are completed. All simulated trading data is explicitly labeled as demonstration/sandbox data.

---

## Product: Dhan Instant

DhanFunded offers **one** streamlined funding model — **Dhan Instant** — with no evaluation phases and no profit targets.

| Account Size | Initial Purchase Fee* | Daily DD (3%) | Max DD (4%) | Max Floating Loss (1%) | Profit Split |
|---:|---:|---:|---:|---:|---:|
| \$1,500 | \$19 | \$45 | \$60 | \$15 | 80% / 20% |
| \$5,000 | \$49 | \$150 | \$200 | \$50 | 80% / 20% |
| \$10,000 | \$89 | \$300 | \$400 | \$100 | 80% / 20% |
| \$25,000 | \$199 | \$750 | \$1,000 | \$250 | 80% / 20% |
| \$50,000 | \$349 | \$1,500 | \$2,000 | \$500 | 80% / 20% |
| \$100,000 | \$599 | \$3,000 | \$4,000 | \$1,000 | 80% / 20% |

*\*Initial fees are configurable business assumptions managed via the Admin Panel and stored as versioned rule snapshots per purchased account.*

---

## Monorepo Structure

```text
DhanFunded/
├── apps/
│   ├── web/                    # Next.js App Router frontend (public site, trader dashboard, admin portal)
│   ├── api/                    # NestJS REST API, WebSockets, Swagger/OpenAPI
│   └── worker/                 # BullMQ background jobs (provisioning, risk monitoring, emails)
├── packages/
│   ├── config/                 # Shared ESLint/TS/env validation configs
│   ├── database/               # Prisma schema, migrations, and sandbox seed script
│   ├── risk-engine/            # Deterministic decimal-safe risk calculation engine
│   ├── trading-integrations/   # Provider-independent MT5 interface & labeled sandbox adapter
│   ├── types/                  # Shared domain types, DTOs, and Zod schemas
│   └── ui/                     # Branded SVG logos, design tokens, and shared UI primitives
├── docs/                       # Architecture, decisions, deployment, integrations, readiness
└── .github/workflows/          # CI/CD workflows (lint, typecheck, test, build, security)
```

---

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Framer Motion, Lucide Icons, Recharts, TanStack Query, Zustand, React Hook Form, Zod
- **Backend:** NestJS, TypeScript, REST APIs, Swagger/OpenAPI, BullMQ, Redis
- **Database:** PostgreSQL, Prisma ORM, Redis
- **Decimal Precision:** `decimal.js` for all ledger, drawdown, and payout calculations
- **Security:** AES-256-GCM credential encryption, bcrypt/argon2 password hashing, HTTP-only cookies, HMAC-signed webhooks, RBAC, audit logging
- **Infrastructure:** Docker, Docker Compose, GitHub Actions

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+ (tested on Node 22)
- npm 10+
- Docker & Docker Compose (optional for PostgreSQL/Redis)

### 1. Environment Setup
```bash
cp .env.example .env
npm install
```

### 2. Start Infrastructure (PostgreSQL & Redis)
```bash
docker compose up -d postgres redis
```

### 3. Database Setup & Sandbox Seed
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Run Development Servers
```bash
npm run dev
```

- **Web App:** http://localhost:3000
- **API & Swagger Docs:** http://localhost:4000/api/docs

---

## Testing & Verification

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Technical Decisions](docs/DECISIONS.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [External Integrations](docs/INTEGRATIONS.md)
- [Production Readiness Checklist](docs/PRODUCTION_READINESS.md)
- [Development Progress](DEVELOPMENT_PROGRESS.md)
- [Roadmap](ROADMAP.md)
- [Security Policy](SECURITY.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

---

## Development Status

Active development — **Verified Sandbox Platform (`v1.0.0-beta.2` / Phase 3)**. See [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md) for verified status, commit history, and remaining external dependencies.

## Screenshots (Actual Playwright Captures)

| Desktop Homepage | Trader Dashboard |
|---|---|
| ![DhanFunded Desktop Homepage](docs/screenshots/home-desktop.png) | ![DhanFunded Trader Dashboard](docs/screenshots/dashboard-desktop.png) |

| Sandbox Checkout | Mobile Homepage (390px) |
|---|---|
| ![DhanFunded Checkout](docs/screenshots/checkout-desktop.png) | ![DhanFunded Mobile Homepage](docs/screenshots/home-mobile.png) |

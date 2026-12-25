# Changelog

All notable changes to **DhanFunded** are documented in this file. This project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0-beta.1] - 2026-12-25 (Verified Sandbox Platform)

### Added
- Monorepo workspaces (`apps/web`, `apps/api`, `apps/worker`, `packages/types`, `packages/risk-engine`, `packages/trading-integrations`, `packages/database`).
- Custom geometric SVG DhanFunded logo, animated Framer Motion reveal, and favicon (`icon.svg`).
- Public website inspired by dark-navy hero + crisp white/blue FinTech design system, including `/instant-funding`, `/rules`, `/payouts`, `/faq`, `/about`, `/contact`, `/help`, `/affiliate`, `/status`, `/login`, `/register`, and `/legal/[slug]`.
- Interactive `/checkout` purchase flow with tier selector, coupon validation (`LAUNCH10`), payment method selector, rule acceptance, and simulated order confirmation.
- Interactive `/dashboard` trader portal with sidebar, equity & daily P&L charts (Recharts), risk progress bars, credential reveal toggle, trade history table, and 80/20 payout request simulator.
- Protected `/admin` control panel overview with production activation gates, product/rule table, payout queue, and audit log view.
- Deterministic `decimal.js` risk engine with daily DD (3%), static max DD (4%), aggregate floating loss (1%), UTC reset boundaries, stale/duplicate/out-of-order guards, and payout eligibility validation (8/8 unit tests).
- Provider-independent MT5 integration interface and labeled `SandboxTradingAdapter` (2/2 unit tests).
- NestJS REST API with AES-256-GCM credential encryption, scrypt password hashing, HMAC-SHA256 webhook signature verification, and idempotent sandbox webhook handling (3/3 unit tests).
- Normalized Prisma schema with 30+ models and sandbox seed script (`prisma validate` passed).
- Docker Compose (`postgres`, `redis`, `minio`) and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- SEO metadata, `sitemap.ts`, and `robots.ts`.

### Fixed
- Resolved Framer Motion TypeScript error on `DhanFundedLogo` SVG path animation.

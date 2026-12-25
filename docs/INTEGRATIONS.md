# External Integrations

## 1. Payment Providers

DhanFunded defines a `PaymentProvider` interface supporting:
- Server-side order creation
- Signed webhook verification (HMAC-SHA256)
- Idempotent processing via `PaymentWebhookEvent`
- Refund initiation and reconciliation

| Provider | Status | Requirements for Live Activation |
|---|---|---|
| Sandbox Adapter | Implemented (dev/test) | Enabled automatically when `DHANFUNDED_MODE=sandbox` |
| Stripe | Interface ready | Merchant account approval for prop trading category, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Razorpay | Interface ready | Merchant account approval, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |

## 2. Trading Platform (MetaTrader 5)

DhanFunded defines a `TradingPlatformAdapter` interface in `packages/trading-integrations`:
- `createAccount`, `getAccountSummary`, `getOpenPositions`, `getClosedTrades`
- `suspendAccount`, `reactivateAccount`, `adjustBalance`, `updateTradingPermissions`

| Adapter | Status | Requirements for Live Activation |
|---|---|---|
| Sandbox Simulator | Implemented (labeled simulated) | Local dev & testing only |
| Licensed MT5 Manager API | Interface ready | Authorized broker partnership or licensed MT5 Manager API gateway credentials |

> **Important:** Public MetaTrader 5 APIs cannot create brokerage accounts without authorized broker/Manager API access. DhanFunded never fabricates MT5 endpoints.

## 3. Transactional Email

Supports `console` (default dev logger), `resend`, and `ses`. Production requires verified domain DNS records (SPF, DKIM, DMARC) and API keys.

## 4. Object Storage (KYC Documents)

Uses S3-compatible private bucket storage (MinIO in dev, AWS S3 / R2 in prod). All KYC uploads must use signed URLs, encryption at rest, and strict RBAC access checks.

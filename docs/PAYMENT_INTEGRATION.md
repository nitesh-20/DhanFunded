# Payment Integration Guide

## Current Status
- **Sandbox Payment Flow (`POST /api/v1/orders` → `POST /api/v1/orders/:id/sandbox-pay`):** Implemented & verified with HMAC-SHA256 webhook verification and duplicate event idempotency.
- **Live Payment Gateways (Stripe / Razorpay / Cashfree):** **DISABLED (`ENABLE_LIVE_PAYMENTS=false`)** — requires explicit merchant approval for the proprietary trading business category.

## Security Guarantees
- Never trust frontend success redirects as proof of payment.
- Always verify webhook HMAC-SHA256 signatures using timing-safe comparison (`crypto.timingSafeEqual`).
- Deduplicate events via unique `PaymentWebhookEvent.externalEventId`.
- Never store raw card numbers.
- Post balanced double-entry ledger entries (`CASH_SANDBOX` debit / `REV_ACCOUNT_FEES` credit) only after verified confirmation.

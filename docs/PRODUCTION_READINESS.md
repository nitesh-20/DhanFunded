# Production Readiness Checklist

> **Current Status:** NOT READY FOR LIVE CAPITAL/PAYMENTS — Sandbox Platform under active development.

## Commercial & Legal
- [ ] Qualified legal review of Terms & Conditions, Privacy Policy, Refund Policy, Risk Disclosure, and Prohibited Trading Practices
- [ ] Jurisdiction eligibility & sanctions screening rules finalized
- [ ] Payment processor approval obtained for proprietary trading business category
- [ ] Authorized broker / licensed MT5 Manager API agreement signed
- [ ] Clear distinction between simulated funded accounts and live capital audited on every page

## Security
- [ ] All secrets stored in managed secret store (zero secrets in Git)
- [ ] AES-256-GCM encryption key rotation policy configured
- [ ] Strict CSP, CORS, CSRF, and rate-limiting verified
- [ ] Dependency vulnerability scan & secret scan passing in CI
- [ ] Private encrypted S3 bucket configured for KYC documents
- [ ] Penetration test / external security audit completed

## Engineering & Operations
- [ ] CI/CD pipeline green on `main` (lint, typecheck, unit/integration/e2e tests, build)
- [ ] Automated PostgreSQL backups & tested point-in-time recovery
- [ ] Monitoring, structured logging, error tracking, and risk-engine outage alerts active
- [ ] Runbook tested for MT5 outage, webhook replay, and payout reconciliation
- [ ] `ENABLE_LIVE_PAYMENTS`, `ENABLE_LIVE_MT5_PROVISIONING`, `ENABLE_LIVE_PAYOUTS` enabled only after sign-off

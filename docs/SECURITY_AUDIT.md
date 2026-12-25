# Security Audit Report

> **Audit Date:** 2026-12-25  
> **Repository Visibility:** Public (`https://github.com/nitesh-20/DhanFunded`)

## Verified Controls
- **Full Git History Secret Scan:** Passed — **0 `.env` files committed**, **0 real API keys, private keys, or live tokens found** across all branches/commits.
- **Credential Encryption:** AES-256-GCM encryption/decryption verified in `apps/api/src/security.ts`.
- **Password Hashing:** `scrypt` with per-user random salt and timing-safe comparison.
- **Webhook Verification:** HMAC-SHA256 with `crypto.timingSafeEqual` + event ID idempotency.
- **Production Auth Hardening:** Sandbox demo & admin logins (`demo.trader@dhanfunded.example.com`, `admin@dhanfunded.example.com`) are strictly excluded & rejected (`403`) when `DHANFUNDED_MODE=production`.
- **Admin Simulator Gate:** `POST /api/v1/admin/accounts/:id/simulate` requires admin role and throws `403` when `DHANFUNDED_MODE=production`.
- **Next.js Security Patch:** Upgraded `15.1.6` → `15.5.31` (patched `CVE-2025-66478`).

## Open Security Recommendations Before Live Launch
1. Consider migrating proprietary risk/ledger modules to a private repo if commercial IP protection is desired.
2. Add external penetration testing and WAF/rate-limiting (e.g., Cloudflare) before public production traffic.
3. Configure managed secrets (Vault / Cloud Secret Manager) and rotate `ENCRYPTION_KEY_HEX` and JWT signing secrets.

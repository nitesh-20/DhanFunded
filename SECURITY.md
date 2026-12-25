# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in DhanFunded, **do not open a public issue**. Report it privately to the repository maintainers with reproduction steps and impact assessment.

## Secret & Data Hygiene

Never commit:
- `.env` files or API keys
- Database credentials or JWT signing secrets
- Payment gateway secrets or webhook signing keys
- MT5 Manager API credentials or trading account passwords
- Encryption keys
- Customer KYC documents or personal data
- Production database dumps or real transaction records

## Implemented Security Controls (Planned & Active)

- Strict TypeScript validation and Zod input schemas
- Secure password hashing and HTTP-only session cookies
- Role-Based Access Control (RBAC) for Trader and Admin portals
- AES-256-GCM encryption for stored trading credentials
- HMAC-SHA256 webhook signature verification and idempotency keys
- Double-entry immutable ledger for all financial transactions
- Deterministic decimal-safe risk engine (`decimal.js`)
- Audit logging for sensitive administrative and risk actions
- Sandbox/Production mode separation with live execution flags defaulting to `false`

## Remediation Protocol

If a secret is accidentally committed:
1. Stop further pushes immediately.
2. Rotate/revoke the affected credential.
3. Document the incident and remediate git history only with explicit authorization.

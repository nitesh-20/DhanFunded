# Incident Response Playbook

## Severity Levels
- **SEV-1 (Critical):** Suspected secret leak, ledger imbalance, unauthorized admin access, duplicate live payout, or payment webhook forgery.
- **SEV-2 (High):** Trading provider outage, stale market data > 120s, BullMQ queue stall, or database outage.
- **SEV-3 (Normal):** Non-critical UI defect or single user ticket escalation.

## Immediate Actions
1. **Freeze Live Risk:** Set `ENABLE_LIVE_PAYMENTS=false`, `ENABLE_LIVE_MT5_PROVISIONING=false`, `ENABLE_LIVE_PAYOUTS=false`.
2. **Rotate Credentials:** If any secret is exposed, revoke/rotate immediately via the provider console and update secret store.
3. **Preserve Evidence:** Export `AuditLog`, `RiskEvent`, `PaymentWebhookEvent`, and `LedgerEntry` records for forensic review.
4. **Never Silently Hide:** Document the incident root cause, blast radius, and remediation in a post-incident review.

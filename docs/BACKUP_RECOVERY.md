# Backup & Disaster Recovery

## PostgreSQL
- **Development:** Local PostgreSQL 16 (`localhost:5432/dhanfunded`).
- **Production:** Enable automated daily snapshots + Point-in-Time Recovery (PITR) on managed PostgreSQL (e.g., Neon, AWS RDS, or Supabase).
- **Restore drill:** Restore snapshot into an isolated staging DB, verify `prisma migrate status`, row counts, and balanced `LedgerEntry` sum (`SUM(DEBIT) === SUM(CREDIT)`).

## Redis
- **Persistence:** AOF (`appendonly yes`) enabled locally in `/opt/homebrew/var/db/redis`.
- **BullMQ recovery:** Uncompleted jobs remain durable in Redis AOF and retry automatically with exponential backoff (`attempts: 3`) when the worker restarts.

## Rollback
1. Revert deployment to previous immutable container image/tag (e.g., `v1.0.0-beta.3`).
2. Keep database migrations backward-compatible (expand-and-contract pattern).
3. Disable live flags (`ENABLE_LIVE_*=false`) immediately during any financial discrepancy.

# Payout Infrastructure

## Validation Rules (Deterministic `decimal.js`)
- Account status must be `ACTIVE`.
- KYC verification must be `APPROVED`.
- Zero open positions allowed at request time.
- Requested amount must be within **1% min** to **3% max** of initial balance.
- Requested amount cannot exceed available realized profit minus pending payouts.
- Equity after payout must stay above static maximum drawdown floor (`initial - 4%`).
- Profit split: **80% Trader / 20% Firm**.

## Double-Entry Ledger
Every payout reservation posts balanced entries:
- `DEBIT`: `EXP_TRADER_PAYOUTS` (80% trader share)
- `CREDIT`: `LIAB_TRADER_PAYOUTS` (80% trader share)

## Production Gate
Live payouts remain disabled (`ENABLE_LIVE_PAYOUTS=false`) until KYC/AML, payment reconciliation, and dual-approval workflows are active.

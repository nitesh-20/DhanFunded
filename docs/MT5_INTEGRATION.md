# MT5 Trading Platform Integration Guide

## Current Status
- **Sandbox Simulator (`SandboxTradingAdapter`):** Implemented & verified (`packages/trading-integrations`).
- **Live MT5 Manager API:** **BLOCKED** — requires authorized broker partnership or licensed MetaTrader 5 Manager API credentials.

## Interface Contract
Defined in `packages/trading-integrations/src/index.ts`:
- `createAccount`, `getAccountSummary`, `getOpenPositions`, `getClosedTrades`
- `suspendAccount`, `reactivateAccount`, `adjustBalance`, `updateTradingPermissions`

## Important Boundaries
- Public MT5 APIs cannot create brokerage accounts without licensed broker/Manager API access.
- DhanFunded never invents MT5 endpoints and never presents simulated `DFSIM-*` accounts as live brokerage accounts.
- Credentials returned by authorized providers must be encrypted at rest with AES-256-GCM before storage.

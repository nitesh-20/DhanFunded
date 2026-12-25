# Architecture & Business Logic Decisions (ADR)

## ADR-001: Single Product — Dhan Instant
- **Decision:** Offer exclusively one instant funding model (`Dhan Instant`) with zero evaluation phases and zero profit targets.
- **Rationale:** Keeps the product transparent, reduces cognitive friction for traders, and avoids complex multi-phase state machines.

## ADR-002: Decimal Arithmetic (`decimal.js`)
- **Decision:** Use `decimal.js` across `packages/risk-engine`, ledger posting, and payout validation.
- **Rationale:** Eliminates floating-point rounding bugs in drawdown floors, floating loss totals, and profit splits.

## ADR-003: Immutable Trading Rule Versions
- **Decision:** Attach an immutable `TradingRuleVersion` record to every purchased `TradingAccount`.
- **Rationale:** Admin updates to pricing or risk rules must never retroactively alter existing customer contracts.

## ADR-004: Static Max Drawdown & Daily Reference
- **Decision:** Maximum drawdown (4%) is static from initial balance. Daily drawdown (3%) reference is `max(balance, equity)` at the configured daily reset (default `UTC`). Maximum aggregate floating loss (1%) applies across all open positions including commissions and swaps.
- **Rationale:** Clear, auditable, server-side deterministic rules with UTC authoritative timestamps.

## ADR-005: Sandbox-First External Adapters
- **Decision:** Ship fully tested sandbox adapters for payments and MT5 account provisioning, explicitly labeled as simulated.
- **Rationale:** Enables end-to-end development and verification without inventing fake API endpoints or risking real funds before commercial approvals.

## ADR-006: Private Repository Visibility
- **Decision:** Initialize `DhanFunded` as a private GitHub repository.
- **Rationale:** Contains proprietary business logic, risk engine rules, and financial ledger architecture.

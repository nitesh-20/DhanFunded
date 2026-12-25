import { DHAN_INSTANT_TIERS, type InstantAccountTier } from "@dhanfunded/types";

export { DHAN_INSTANT_TIERS, type InstantAccountTier };

export const DEMO_EQUITY_SERIES = [
  { day: "Day 1", equity: 10000, floor: 9600, dailyRef: 10000 },
  { day: "Day 2", equity: 10085, floor: 9600, dailyRef: 10085 },
  { day: "Day 3", equity: 10040, floor: 9600, dailyRef: 10085 },
  { day: "Day 4", equity: 10160, floor: 9600, dailyRef: 10160 },
  { day: "Day 5", equity: 10240, floor: 9600, dailyRef: 10240 },
  { day: "Day 6", equity: 10210, floor: 9600, dailyRef: 10240 },
  { day: "Day 7", equity: 10315, floor: 9600, dailyRef: 10315 },
];

export const DEMO_DAILY_PNL = [
  { day: "Mon", pnl: 85 },
  { day: "Tue", pnl: -45 },
  { day: "Wed", pnl: 120 },
  { day: "Thu", pnl: 80 },
  { day: "Fri", pnl: -30 },
  { day: "Sat", pnl: 105 },
];

export const DEMO_TRADES = [
  { ticket: "SIM-84012", symbol: "EURUSD", side: "BUY", lots: "0.50", open: "1.08420", close: "1.08610", pnl: "+95.00", commission: "-3.50", status: "CLOSED" },
  { ticket: "SIM-84019", symbol: "XAUUSD", side: "SELL", lots: "0.10", open: "2642.50", close: "2635.20", pnl: "+73.00", commission: "-2.00", status: "CLOSED" },
  { ticket: "SIM-84027", symbol: "GBPUSD", side: "BUY", lots: "0.30", open: "1.25800", close: "1.25690", pnl: "-33.00", commission: "-2.10", status: "CLOSED" },
  { ticket: "SIM-84034", symbol: "US30", side: "BUY", lots: "0.20", open: "42810", close: "42900", pnl: "+180.00", commission: "-4.00", status: "CLOSED" },
];

export const DEMO_ACCOUNTS = [
  {
    id: "acc-demo-10k",
    loginId: "DFSIM-482910",
    tierName: "Dhan Instant $10,000",
    platform: "MT5 (Sandbox)",
    server: "DhanFunded-Sandbox-01",
    status: "ACTIVE" as const,
    initialBalance: 10000,
    balance: 10315,
    equity: 10298,
    dailyRef: 10240,
    dailyDdLimit: 300,
    dailyUsed: 0,
    maxDdLimit: 400,
    maxUsed: 0,
    floatingLossLimit: 100,
    floatingLossUsed: 17,
    purchasedAt: "2026-12-18",
  },
  {
    id: "acc-demo-25k",
    loginId: "DFSIM-519042",
    tierName: "Dhan Instant $25,000",
    platform: "MT5 (Sandbox)",
    server: "DhanFunded-Sandbox-01",
    status: "ACTIVE" as const,
    initialBalance: 25000,
    balance: 25420,
    equity: 25365,
    dailyRef: 25480,
    dailyDdLimit: 750,
    dailyUsed: 115,
    maxDdLimit: 1000,
    maxUsed: 0,
    floatingLossLimit: 250,
    floatingLossUsed: 55,
    purchasedAt: "2026-12-20",
  },
];

export const FAQ_ITEMS = [
  {
    category: "Funding Model",
    q: "What is Dhan Instant?",
    a: "Dhan Instant is DhanFunded's single instant funding model. There are zero evaluation phases, no profit targets, and no minimum trading days. You select your account size, complete verification/payment, and receive access to a simulated funded account immediately after provisioning.",
  },
  {
    category: "Risk Rules",
    q: "How is Daily Drawdown (3%) calculated?",
    a: "Daily drawdown is 3% of the initial account balance. At each daily reset (00:00 UTC), the reference is set to the higher of your balance or equity. Your daily loss floor equals that reference minus the 3% allowance.",
  },
  {
    category: "Risk Rules",
    q: "How does the 1% Maximum Floating Loss rule work?",
    a: "Across all open positions combined (including commissions and swaps), aggregate floating loss must remain below 1% of the initial account balance. For a $10,000 account, that allowance is $100.",
  },
  {
    category: "Risk Rules",
    q: "Is Maximum Drawdown (4%) static or trailing?",
    a: "Maximum drawdown is static at 4% below your initial account balance. On a $10,000 account, the static maximum loss floor remains $9,600.",
  },
  {
    category: "Payouts",
    q: "How do payouts and the 80/20 profit split work?",
    a: "Eligible accounts can submit payout requests daily (minimum 1%, maximum 3% of initial balance per request) with all open positions closed. Approved payouts split 80% to the trader and 20% to the firm. Daily eligibility does not guarantee instant settlement; processing depends on KYC, reconciliation, and payment-provider availability.",
  },
  {
    category: "Platform & Safety",
    q: "Are these live brokerage accounts?",
    a: "In the current environment, all accounts operate in Sandbox Mode using simulated data. Live MT5 Manager API provisioning, live payments, and live payouts remain disabled until commercial broker/payment approvals and compliance reviews are completed.",
  },
];

export const LEGAL_DOCUMENTS: Record<
  string,
  { title: string; version: string; updatedAt: string; sections: { heading: string; body: string }[] }
> = {
  terms: {
    title: "Terms and Conditions",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Program Overview",
        body: "DhanFunded provides access to simulated proprietary trading accounts under the Dhan Instant model. This template requires review and finalization by qualified legal counsel prior to public commercial launch.",
      },
      {
        heading: "2. Simulated Trading Environment",
        body: "All accounts in sandbox mode are strictly simulated environments. Performance in a simulated account does not guarantee future results or live capital allocation.",
      },
      {
        heading: "3. Rule Versioning",
        body: "Each purchased account is governed by an immutable snapshot of the TradingRuleVersion attached at the time of checkout.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Data We Collect",
        body: "We collect account registration details, authentication logs, order metadata, and (when required for payouts) KYC verification references stored in private encrypted object storage.",
      },
      {
        heading: "2. Payment & Credential Security",
        body: "DhanFunded never stores raw payment card numbers. Trading credentials are encrypted at rest using AES-256-GCM.",
      },
    ],
  },
  refund: {
    title: "Refund Policy",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Eligibility",
        body: "Refund eligibility depends on whether trading credentials have been issued and trading activity has commenced. Final refund terms must be approved by legal counsel and payment providers.",
      },
    ],
  },
  "risk-disclosure": {
    title: "Risk Disclosure",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Trading Risk Notice",
        body: "Trading foreign exchange, metals, and indices involves substantial risk of loss. Simulated trading results have inherent limitations and do not represent actual market execution.",
      },
    ],
  },
  "kyc-aml": {
    title: "KYC and AML Policy",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Verification Requirements",
        body: "Identity verification, age verification, jurisdiction eligibility checks, and applicable sanctions screening are required before any payout approval.",
      },
    ],
  },
  "prohibited-practices": {
    title: "Prohibited Trading Practices",
    version: "Draft v1.0 — Requires Legal Review",
    updatedAt: "2026-12-25",
    sections: [
      {
        heading: "1. Integrity Rules",
        body: "Latency arbitrage, tick scalping exploits, unauthorized account sharing, copy trading across restricted accounts, and manipulative order patterns are prohibited.",
      },
    ],
  },
};

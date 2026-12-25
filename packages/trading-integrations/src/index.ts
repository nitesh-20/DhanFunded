import crypto from "node:crypto";

export interface ProvisionAccountRequest {
  externalOrderId: string;
  traderName: string;
  traderEmail: string;
  initialBalanceUsd: number;
  leverage: string;
  group?: string;
}

export interface ProvisionedAccountCredentials {
  provider: "SANDBOX_SIMULATOR" | "MT5_MANAGER_API";
  isSimulated: boolean;
  loginId: string;
  server: string;
  tradingPassword: string;
  investorPassword: string;
  group: string;
  provisionedAt: string;
}

export interface TradingAccountSummary {
  loginId: string;
  balance: string;
  equity: string;
  marginUsed: string;
  freeMargin: string;
  isSuspended: boolean;
  tradingEnabled: boolean;
  snapshotAt: string;
  isSimulated: boolean;
}

export interface TradingPosition {
  positionId: string;
  symbol: string;
  side: "BUY" | "SELL";
  volume: string;
  openPrice: string;
  currentPrice: string;
  floatingPnl: string;
  commission: string;
  swap: string;
  openedAt: string;
}

export interface ClosedTrade {
  ticketId: string;
  symbol: string;
  side: "BUY" | "SELL";
  volume: string;
  openPrice: string;
  closePrice: string;
  realizedPnl: string;
  commission: string;
  swap: string;
  openedAt: string;
  closedAt: string;
}

/**
 * Provider-independent interface for trading platform integrations.
 * Live MT5 Manager API requires licensed broker access.
 */
export interface TradingPlatformAdapter {
  readonly providerName: "SANDBOX_SIMULATOR" | "MT5_MANAGER_API";
  readonly isSimulated: boolean;
  createAccount(req: ProvisionAccountRequest): Promise<ProvisionedAccountCredentials>;
  getAccountSummary(loginId: string): Promise<TradingAccountSummary>;
  getOpenPositions(loginId: string): Promise<TradingPosition[]>;
  getClosedTrades(loginId: string): Promise<ClosedTrade[]>;
  suspendAccount(loginId: string, reason: string): Promise<void>;
  reactivateAccount(loginId: string): Promise<void>;
  adjustBalance(loginId: string, amountUsd: number, comment: string): Promise<TradingAccountSummary>;
  updateTradingPermissions(loginId: string, tradingEnabled: boolean): Promise<void>;
}

function randomSecret(length = 12): string {
  return crypto.randomBytes(length).toString("base64url").slice(0, length);
}

/**
 * Labeled Sandbox Trading Adapter for local development and automated testing.
 * NEVER represents a live MetaTrader 5 brokerage account.
 */
export class SandboxTradingAdapter implements TradingPlatformAdapter {
  readonly providerName = "SANDBOX_SIMULATOR" as const;
  readonly isSimulated = true;
  private readonly accounts = new Map<
    string,
    {
      balance: number;
      equity: number;
      isSuspended: boolean;
      tradingEnabled: boolean;
      positions: TradingPosition[];
      trades: ClosedTrade[];
    }
  >();

  async createAccount(req: ProvisionAccountRequest): Promise<ProvisionedAccountCredentials> {
    const numericSuffix = Math.floor(100000 + Math.random() * 899999);
    const loginId = `DFSIM-${numericSuffix}`;
    this.accounts.set(loginId, {
      balance: req.initialBalanceUsd,
      equity: req.initialBalanceUsd,
      isSuspended: false,
      tradingEnabled: true,
      positions: [],
      trades: [],
    });

    return {
      provider: this.providerName,
      isSimulated: true,
      loginId,
      server: "DhanFunded-Sandbox-01",
      tradingPassword: `Sb!${randomSecret(10)}`,
      investorPassword: `Ro!${randomSecret(10)}`,
      group: req.group ?? "sandbox\\DhanInstant",
      provisionedAt: new Date().toISOString(),
    };
  }

  async getAccountSummary(loginId: string): Promise<TradingAccountSummary> {
    const acct = this.accounts.get(loginId);
    if (!acct) {
      throw new Error(`Sandbox account not found: ${loginId}`);
    }
    return {
      loginId,
      balance: acct.balance.toFixed(2),
      equity: acct.equity.toFixed(2),
      marginUsed: "0.00",
      freeMargin: acct.equity.toFixed(2),
      isSuspended: acct.isSuspended,
      tradingEnabled: acct.tradingEnabled,
      snapshotAt: new Date().toISOString(),
      isSimulated: true,
    };
  }

  async getOpenPositions(loginId: string): Promise<TradingPosition[]> {
    return this.accounts.get(loginId)?.positions ?? [];
  }

  async getClosedTrades(loginId: string): Promise<ClosedTrade[]> {
    return this.accounts.get(loginId)?.trades ?? [];
  }

  async suspendAccount(loginId: string, _reason: string): Promise<void> {
    const acct = this.accounts.get(loginId);
    if (!acct) throw new Error(`Sandbox account not found: ${loginId}`);
    acct.isSuspended = true;
    acct.tradingEnabled = false;
  }

  async reactivateAccount(loginId: string): Promise<void> {
    const acct = this.accounts.get(loginId);
    if (!acct) throw new Error(`Sandbox account not found: ${loginId}`);
    acct.isSuspended = false;
    acct.tradingEnabled = true;
  }

  async adjustBalance(loginId: string, amountUsd: number, _comment: string): Promise<TradingAccountSummary> {
    const acct = this.accounts.get(loginId);
    if (!acct) throw new Error(`Sandbox account not found: ${loginId}`);
    acct.balance += amountUsd;
    acct.equity += amountUsd;
    return this.getAccountSummary(loginId);
  }

  async updateTradingPermissions(loginId: string, tradingEnabled: boolean): Promise<void> {
    const acct = this.accounts.get(loginId);
    if (!acct) throw new Error(`Sandbox account not found: ${loginId}`);
    acct.tradingEnabled = tradingEnabled;
  }
}

/**
 * Placeholder factory ensuring live MT5 provisioning stays disabled
 * unless explicitly configured with authorized credentials.
 */
export function createTradingAdapter(mode: "sandbox" | "live" = "sandbox"): TradingPlatformAdapter {
  if (mode === "live") {
    throw new Error(
      "Live MT5 Manager API adapter requires licensed broker access and MT5_MANAGER_API_URL / MT5_MANAGER_API_KEY configuration.",
    );
  }
  return new SandboxTradingAdapter();
}

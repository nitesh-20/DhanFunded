import { describe, expect, it } from "vitest";
import { createTradingAdapter, SandboxTradingAdapter } from "./index.js";

describe("SandboxTradingAdapter", () => {
  it("provisions a clearly labeled simulated account", async () => {
    const adapter = new SandboxTradingAdapter();
    const creds = await adapter.createAccount({
      externalOrderId: "ord-1",
      traderName: "Demo Trader",
      traderEmail: "demo@dhanfunded.example.com",
      initialBalanceUsd: 10000,
      leverage: "1:50",
    });
    expect(creds.isSimulated).toBe(true);
    expect(creds.provider).toBe("SANDBOX_SIMULATOR");
    expect(creds.loginId).toMatch(/^DFSIM-\d{6}$/);

    const summary = await adapter.getAccountSummary(creds.loginId);
    expect(summary.balance).toBe("10000.00");
    expect(summary.tradingEnabled).toBe(true);

    await adapter.suspendAccount(creds.loginId, "Daily drawdown breach");
    const suspended = await adapter.getAccountSummary(creds.loginId);
    expect(suspended.isSuspended).toBe(true);
    expect(suspended.tradingEnabled).toBe(false);

    await adapter.reactivateAccount(creds.loginId);
    const active = await adapter.getAccountSummary(creds.loginId);
    expect(active.isSuspended).toBe(false);
    expect(active.tradingEnabled).toBe(true);
  });

  it("blocks live MT5 adapter when unconfigured", () => {
    expect(() => createTradingAdapter("live")).toThrow(/licensed broker access/i);
  });
});

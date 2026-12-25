import { describe, expect, it } from "vitest";
import {
  evaluateAccountRisk,
  getNextDailyResetUtc,
  validatePayoutEligibility,
  type RiskRuleSnapshot,
} from "./index.js";

const tenKRules: RiskRuleSnapshot = {
  initialBalance: "10000.00",
  dailyDrawdownPercent: "3",
  maxDrawdownPercent: "4",
  maxFloatingLossPercent: "1",
  minPayoutPercent: "1",
  maxPayoutPercent: "3",
  profitSplitTraderPercent: "80",
  staleDataThresholdSeconds: 120,
  resetTimezone: "UTC",
};

describe("DhanFunded Risk Engine ($10,000 Dhan Instant)", () => {
  const now = new Date("2026-12-25T10:00:00.000Z");

  it("reports SAFE when account is healthy", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-1",
      eventTimestamp: new Date("2026-12-25T09:59:50.000Z"),
      evaluatedAt: now,
      balance: "10200.00",
      equity: "10180.00",
      dayStartBalance: "10000.00",
      dayStartEquity: "10000.00",
      openPositions: [
        { positionId: "p1", symbol: "EURUSD", floatingPnl: "-15.00", commission: "3.50", swap: "-1.50" },
      ],
    });
    expect(result.status).toBe("SAFE");
    expect(result.breached).toBe(false);
    expect(result.dailyAllowance).toBe("300.00");
    expect(result.maxAllowance).toBe("400.00");
    expect(result.maxFloatingLossAllowance).toBe("100.00");
    expect(result.aggregateFloatingLoss).toBe("20.00");
  });

  it("uses max(balance, equity) at daily reset as reference", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-2",
      eventTimestamp: now,
      evaluatedAt: now,
      balance: "10100.00",
      equity: "10050.00",
      dayStartBalance: "10200.00",
      dayStartEquity: "10350.00",
      openPositions: [],
    });
    expect(result.dailyReference).toBe("10350.00");
    expect(result.dailyLossFloor).toBe("10050.00");
    expect(result.breached).toBe(true);
    expect(result.breachReasons).toContain("DAILY_DRAWDOWN_BREACH");
  });

  it("detects aggregate floating loss breach including commissions and swaps", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-3",
      eventTimestamp: now,
      evaluatedAt: now,
      balance: "10000.00",
      equity: "9899.00",
      dayStartBalance: "10000.00",
      dayStartEquity: "10000.00",
      openPositions: [
        { positionId: "p1", symbol: "XAUUSD", floatingPnl: "-60.00", commission: "5.00", swap: "-2.00" },
        { positionId: "p2", symbol: "GBPUSD", floatingPnl: "-30.00", commission: "3.00", swap: "0.00" },
      ],
    });
    expect(result.aggregateFloatingLoss).toBe("100.00");
    expect(result.breached).toBe(true);
    expect(result.breachReasons).toContain("MAX_FLOATING_LOSS_BREACH");
  });

  it("detects static max drawdown breach", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-4",
      eventTimestamp: now,
      evaluatedAt: now,
      balance: "9600.00",
      equity: "9600.00",
      dayStartBalance: "9800.00",
      dayStartEquity: "9800.00",
      openPositions: [],
    });
    expect(result.maxLossFloor).toBe("9600.00");
    expect(result.breached).toBe(true);
    expect(result.breachReasons).toContain("MAX_DRAWDOWN_BREACH");
  });

  it("ignores duplicate events and does not breach", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-dup",
      eventTimestamp: now,
      evaluatedAt: now,
      balance: "9000.00",
      equity: "9000.00",
      dayStartBalance: "10000.00",
      dayStartEquity: "10000.00",
      openPositions: [],
      processedEventIds: new Set(["evt-dup"]),
    });
    expect(result.status).toBe("IGNORED_DUPLICATE");
    expect(result.breached).toBe(false);
  });

  it("ignores stale snapshots and never issues irreversible breach", () => {
    const result = evaluateAccountRisk(tenKRules, {
      eventId: "evt-stale",
      eventTimestamp: new Date("2026-12-25T09:50:00.000Z"),
      evaluatedAt: now,
      balance: "9000.00",
      equity: "9000.00",
      dayStartBalance: "10000.00",
      dayStartEquity: "10000.00",
      openPositions: [],
    });
    expect(result.status).toBe("DATA_STALE");
    expect(result.breached).toBe(false);
  });

  it("computes next UTC daily reset boundary accurately", () => {
    const next = getNextDailyResetUtc(new Date("2026-12-25T23:59:59.000Z"));
    expect(next.toISOString()).toBe("2026-12-26T00:00:00.000Z");
  });

  it("validates payout eligibility with 80/20 split and guards", () => {
    const ok = validatePayoutEligibility({
      accountStatus: "ACTIVE",
      initialBalance: "10000.00",
      currentBalance: "10300.00",
      currentEquity: "10300.00",
      maxLossFloor: "9600.00",
      openPositionCount: 0,
      pendingPayoutAmount: "0.00",
      kycApproved: true,
      requestedAmount: "250.00",
      rules: tenKRules,
    });
    expect(ok.eligible).toBe(true);
    expect(ok.traderNetPayout).toBe("200.00");
    expect(ok.firmShareAmount).toBe("50.00");

    const blocked = validatePayoutEligibility({
      accountStatus: "ACTIVE",
      initialBalance: "10000.00",
      currentBalance: "10300.00",
      currentEquity: "10300.00",
      maxLossFloor: "9600.00",
      openPositionCount: 1,
      pendingPayoutAmount: "200.00",
      kycApproved: false,
      requestedAmount: "400.00",
      rules: tenKRules,
    });
    expect(blocked.eligible).toBe(false);
    expect(blocked.reasons.length).toBeGreaterThanOrEqual(3);
  });
});

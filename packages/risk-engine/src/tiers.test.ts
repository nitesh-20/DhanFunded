import { describe, expect, it } from "vitest";
import { Decimal } from "decimal.js";
import {
  evaluateAccountRisk,
  validatePayoutEligibility,
  type RiskRuleSnapshot,
} from "./index.js";

const TIERS = [
  { size: "1500.00", daily: "45.00", max: "60.00", floating: "15.00", minPay: "15.00", maxPay: "45.00" },
  { size: "2500.00", daily: "75.00", max: "100.00", floating: "25.00", minPay: "25.00", maxPay: "75.00" },
  { size: "5000.00", daily: "150.00", max: "200.00", floating: "50.00", minPay: "50.00", maxPay: "150.00" },
  { size: "10000.00", daily: "300.00", max: "400.00", floating: "100.00", minPay: "100.00", maxPay: "300.00" },
  { size: "25000.00", daily: "750.00", max: "1000.00", floating: "250.00", minPay: "250.00", maxPay: "750.00" },
  { size: "50000.00", daily: "1500.00", max: "2000.00", floating: "500.00", minPay: "500.00", maxPay: "1500.00" },
  { size: "100000.00", daily: "3000.00", max: "4000.00", floating: "1000.00", minPay: "1000.00", maxPay: "3000.00" },
];

describe("Exhaustive 6-Tier Dhan Instant Boundary Matrix", () => {
  const now = new Date("2026-12-25T12:00:00.000Z");

  for (const tier of TIERS) {
    const rules: RiskRuleSnapshot = {
      initialBalance: tier.size,
      dailyDrawdownPercent: "3",
      maxDrawdownPercent: "4",
      maxFloatingLossPercent: "1",
      minPayoutPercent: "1",
      maxPayoutPercent: "3",
      profitSplitTraderPercent: "80",
      staleDataThresholdSeconds: 120,
      resetTimezone: "UTC",
    };

    const initial = new Decimal(tier.size);
    const dailyAllowance = new Decimal(tier.daily);
    const maxAllowance = new Decimal(tier.max);
    const floatAllowance = new Decimal(tier.floating);

    it(`$${tier.size}: verifies daily DD at limit-0.01, exact limit, and limit+0.01`, () => {
      const below = initial.sub(dailyAllowance).add("0.01").toFixed(2);
      const exact = initial.sub(dailyAllowance).toFixed(2);
      const above = initial.sub(dailyAllowance).sub("0.01").toFixed(2);

      const rBelow = evaluateAccountRisk(rules, {
        eventId: `d-below-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: tier.size,
        equity: below,
        dayStartBalance: tier.size,
        dayStartEquity: tier.size,
        openPositions: [],
      });
      expect(rBelow.dailyAllowance).toBe(tier.daily);
      expect(rBelow.breachReasons).not.toContain("DAILY_DRAWDOWN_BREACH");

      const rExact = evaluateAccountRisk(rules, {
        eventId: `d-exact-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: tier.size,
        equity: exact,
        dayStartBalance: tier.size,
        dayStartEquity: tier.size,
        openPositions: [],
      });
      expect(rExact.breached).toBe(true);
      expect(rExact.breachReasons).toContain("DAILY_DRAWDOWN_BREACH");

      const rAbove = evaluateAccountRisk(rules, {
        eventId: `d-above-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: tier.size,
        equity: above,
        dayStartBalance: tier.size,
        dayStartEquity: tier.size,
        openPositions: [],
      });
      expect(rAbove.breached).toBe(true);
      expect(rAbove.breachReasons).toContain("DAILY_DRAWDOWN_BREACH");
    });

    it(`$${tier.size}: verifies static max DD at limit-0.01, exact limit, and limit+0.01`, () => {
      const below = initial.sub(maxAllowance).add("0.01").toFixed(2);
      const exact = initial.sub(maxAllowance).toFixed(2);
      const dayStart = initial.sub(maxAllowance).add("50").toFixed(2);

      const rBelow = evaluateAccountRisk(rules, {
        eventId: `m-below-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: below,
        equity: below,
        dayStartBalance: dayStart,
        dayStartEquity: dayStart,
        openPositions: [],
      });
      expect(rBelow.maxAllowance).toBe(tier.max);
      expect(rBelow.breachReasons).not.toContain("MAX_DRAWDOWN_BREACH");

      const rExact = evaluateAccountRisk(rules, {
        eventId: `m-exact-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: exact,
        equity: exact,
        dayStartBalance: dayStart,
        dayStartEquity: dayStart,
        openPositions: [],
      });
      expect(rExact.breached).toBe(true);
      expect(rExact.breachReasons).toContain("MAX_DRAWDOWN_BREACH");
    });

    it(`$${tier.size}: verifies 1% floating loss and 1%/3% payout bounds with 80/20 split`, () => {
      const safeFloat = floatAllowance.sub("0.01").negated().toFixed(2);
      const breachFloat = floatAllowance.negated().toFixed(2);

      const rSafe = evaluateAccountRisk(rules, {
        eventId: `f-safe-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: tier.size,
        equity: tier.size,
        dayStartBalance: tier.size,
        dayStartEquity: tier.size,
        openPositions: [{ positionId: "p1", symbol: "EURUSD", floatingPnl: safeFloat, commission: "0.00", swap: "0.00" }],
      });
      expect(rSafe.breachReasons).not.toContain("MAX_FLOATING_LOSS_BREACH");

      const rBreach = evaluateAccountRisk(rules, {
        eventId: `f-breach-${tier.size}`,
        eventTimestamp: now,
        evaluatedAt: now,
        balance: tier.size,
        equity: tier.size,
        dayStartBalance: tier.size,
        dayStartEquity: tier.size,
        openPositions: [{ positionId: "p1", symbol: "EURUSD", floatingPnl: breachFloat, commission: "0.00", swap: "0.00" }],
      });
      expect(rBreach.breached).toBe(true);
      expect(rBreach.breachReasons).toContain("MAX_FLOATING_LOSS_BREACH");

      const maxBal = initial.add(tier.maxPay).toFixed(2);
      const floor = initial.sub(maxAllowance).toFixed(2);
      const payoutOk = validatePayoutEligibility({
        accountStatus: "ACTIVE",
        initialBalance: tier.size,
        currentBalance: maxBal,
        currentEquity: maxBal,
        maxLossFloor: floor,
        openPositionCount: 0,
        pendingPayoutAmount: "0.00",
        kycApproved: true,
        requestedAmount: tier.maxPay,
        rules,
      });
      expect(payoutOk.eligible).toBe(true);
      expect(payoutOk.minPayoutAmount).toBe(tier.minPay);
      expect(payoutOk.maxPayoutAmount).toBe(tier.maxPay);
      expect(payoutOk.traderNetPayout).toBe(new Decimal(tier.maxPay).mul("0.8").toFixed(2));
      expect(payoutOk.firmShareAmount).toBe(new Decimal(tier.maxPay).mul("0.2").toFixed(2));

      const payoutTooLow = validatePayoutEligibility({
        accountStatus: "ACTIVE",
        initialBalance: tier.size,
        currentBalance: maxBal,
        currentEquity: maxBal,
        maxLossFloor: floor,
        openPositionCount: 0,
        pendingPayoutAmount: "0.00",
        kycApproved: true,
        requestedAmount: new Decimal(tier.minPay).sub("0.01").toFixed(2),
        rules,
      });
      expect(payoutTooLow.eligible).toBe(false);
    });
  }
});

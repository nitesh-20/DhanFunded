import { Decimal } from "decimal.js";

// Configure high precision for financial calculations
Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export interface RiskRuleSnapshot {
  initialBalance: string;
  dailyDrawdownPercent: string; // e.g. "3"
  maxDrawdownPercent: string; // e.g. "4"
  maxFloatingLossPercent: string; // e.g. "1"
  minPayoutPercent: string; // e.g. "1"
  maxPayoutPercent: string; // e.g. "3"
  profitSplitTraderPercent: string; // e.g. "80"
  staleDataThresholdSeconds: number; // default 120
  resetTimezone: string; // default "UTC"
}

export interface OpenPositionInput {
  positionId: string;
  symbol: string;
  floatingPnl: string; // positive for profit, negative for loss
  commission: string; // negative or positive cost; treated as cost if positive? We normalize using explicit sign: netPnl = floatingPnl + swap - commissionCost
  swap: string; // signed swap credit/debit
}

export interface AccountRiskInput {
  eventId: string;
  eventTimestamp: Date;
  evaluatedAt: Date;
  balance: string;
  equity: string;
  dayStartBalance: string;
  dayStartEquity: string;
  openPositions: OpenPositionInput[];
  processedEventIds?: Set<string>;
  lastProcessedTimestamp?: Date;
}

export type RiskStatus = "SAFE" | "WARNING" | "BREACHED" | "DATA_STALE" | "IGNORED_DUPLICATE" | "IGNORED_OUT_OF_ORDER";

export type BreachReason =
  | "DAILY_DRAWDOWN_BREACH"
  | "MAX_DRAWDOWN_BREACH"
  | "MAX_FLOATING_LOSS_BREACH";

export interface RiskEvaluationResult {
  status: RiskStatus;
  breached: boolean;
  breachReasons: BreachReason[];
  warnings: string[];
  dailyReference: string;
  dailyAllowance: string;
  dailyLossFloor: string;
  dailyUsed: string;
  dailyRemaining: string;
  dailyUtilizationPercent: string;
  maxAllowance: string;
  maxLossFloor: string;
  maxUsed: string;
  maxRemaining: string;
  maxUtilizationPercent: string;
  aggregateFloatingPnl: string;
  aggregateFloatingLoss: string;
  maxFloatingLossAllowance: string;
  floatingLossRemaining: string;
  floatingUtilizationPercent: string;
  nextDailyResetUtc: string;
  evaluatedAt: string;
  eventId: string;
}

export interface PayoutEligibilityInput {
  accountStatus: string;
  initialBalance: string;
  currentBalance: string;
  currentEquity: string;
  maxLossFloor: string;
  openPositionCount: number;
  pendingPayoutAmount: string;
  kycApproved: boolean;
  requestedAmount: string;
  rules: RiskRuleSnapshot;
}

export interface PayoutEligibilityResult {
  eligible: boolean;
  reasons: string[];
  realizedProfit: string;
  traderShareGross: string;
  availableAfterPending: string;
  minPayoutAmount: string;
  maxPayoutAmount: string;
  requestedAmount: string;
  traderNetPayout: string;
  firmShareAmount: string;
}

const HUNDRED = new Decimal(100);
const ZERO = new Decimal(0);

function d(val: string | number | Decimal): Decimal {
  return new Decimal(val);
}

function clampZero(val: Decimal): Decimal {
  return val.lessThan(ZERO) ? ZERO : val;
}

/**
 * Returns the next UTC midnight reset boundary after the provided timestamp.
 */
export function getNextDailyResetUtc(now: Date): Date {
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0),
  );
  return next;
}

/**
 * Returns the start of the current UTC trading day.
 */
export function getCurrentTradingDayStartUtc(now: Date): Date {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0),
  );
}

/**
 * Evaluates deterministic risk rules for a Dhan Instant account.
 * Never issues a breach from stale, duplicate, or out-of-order data.
 */
export function evaluateAccountRisk(
  rules: RiskRuleSnapshot,
  input: AccountRiskInput,
): RiskEvaluationResult {
  const initialBalance = d(rules.initialBalance);
  const balance = d(input.balance);
  const equity = d(input.equity);
  const dayStartBalance = d(input.dayStartBalance);
  const dayStartEquity = d(input.dayStartEquity);

  // Daily drawdown reference = max(balance, equity) at daily reset
  const dailyReference = Decimal.max(dayStartBalance, dayStartEquity);
  const dailyAllowance = initialBalance.mul(d(rules.dailyDrawdownPercent)).div(HUNDRED);
  const dailyLossFloor = dailyReference.sub(dailyAllowance);

  // Static max drawdown from initial balance
  const maxAllowance = initialBalance.mul(d(rules.maxDrawdownPercent)).div(HUNDRED);
  const maxLossFloor = initialBalance.sub(maxAllowance);

  // Aggregate floating loss across all open positions including commissions & swaps
  const maxFloatingLossAllowance = initialBalance
    .mul(d(rules.maxFloatingLossPercent))
    .div(HUNDRED);

  let aggregateFloatingPnl = ZERO;
  for (const pos of input.openPositions) {
    // commission is expected as a non-negative fee cost (if passed negative, abs treats it as cost)
    const commCost = d(pos.commission).abs();
    const netPosPnl = d(pos.floatingPnl).add(d(pos.swap)).sub(commCost);
    aggregateFloatingPnl = aggregateFloatingPnl.add(netPosPnl);
  }
  const aggregateFloatingLoss = aggregateFloatingPnl.lessThan(ZERO)
    ? aggregateFloatingPnl.abs()
    : ZERO;

  const dailyUsed = clampZero(dailyReference.sub(equity));
  const dailyRemaining = clampZero(dailyAllowance.sub(dailyUsed));
  const dailyUtil = dailyAllowance.gt(ZERO)
    ? Decimal.min(HUNDRED, dailyUsed.div(dailyAllowance).mul(HUNDRED))
    : ZERO;

  const maxUsed = clampZero(initialBalance.sub(equity));
  const maxRemaining = clampZero(maxAllowance.sub(maxUsed));
  const maxUtil = maxAllowance.gt(ZERO)
    ? Decimal.min(HUNDRED, maxUsed.div(maxAllowance).mul(HUNDRED))
    : ZERO;

  const floatingRemaining = clampZero(maxFloatingLossAllowance.sub(aggregateFloatingLoss));
  const floatingUtil = maxFloatingLossAllowance.gt(ZERO)
    ? Decimal.min(HUNDRED, aggregateFloatingLoss.div(maxFloatingLossAllowance).mul(HUNDRED))
    : ZERO;

  const nextReset = getNextDailyResetUtc(input.evaluatedAt);

  const base: RiskEvaluationResult = {
    status: "SAFE",
    breached: false,
    breachReasons: [],
    warnings: [],
    dailyReference: dailyReference.toFixed(2),
    dailyAllowance: dailyAllowance.toFixed(2),
    dailyLossFloor: dailyLossFloor.toFixed(2),
    dailyUsed: dailyUsed.toFixed(2),
    dailyRemaining: dailyRemaining.toFixed(2),
    dailyUtilizationPercent: dailyUtil.toFixed(2),
    maxAllowance: maxAllowance.toFixed(2),
    maxLossFloor: maxLossFloor.toFixed(2),
    maxUsed: maxUsed.toFixed(2),
    maxRemaining: maxRemaining.toFixed(2),
    maxUtilizationPercent: maxUtil.toFixed(2),
    aggregateFloatingPnl: aggregateFloatingPnl.toFixed(2),
    aggregateFloatingLoss: aggregateFloatingLoss.toFixed(2),
    maxFloatingLossAllowance: maxFloatingLossAllowance.toFixed(2),
    floatingLossRemaining: floatingRemaining.toFixed(2),
    floatingUtilizationPercent: floatingUtil.toFixed(2),
    nextDailyResetUtc: nextReset.toISOString(),
    evaluatedAt: input.evaluatedAt.toISOString(),
    eventId: input.eventId,
  };

  // Guard 1: Duplicate event check
  if (input.processedEventIds?.has(input.eventId)) {
    return {
      ...base,
      status: "IGNORED_DUPLICATE",
      warnings: ["Duplicate risk event ignored; no breach decision issued."],
    };
  }

  // Guard 2: Out-of-order event check
  if (
    input.lastProcessedTimestamp &&
    input.eventTimestamp.getTime() < input.lastProcessedTimestamp.getTime()
  ) {
    return {
      ...base,
      status: "IGNORED_OUT_OF_ORDER",
      warnings: ["Out-of-order event ignored; awaiting authoritative chronological state."],
    };
  }

  // Guard 3: Stale data check
  const ageSeconds = (input.evaluatedAt.getTime() - input.eventTimestamp.getTime()) / 1000;
  if (ageSeconds > rules.staleDataThresholdSeconds) {
    return {
      ...base,
      status: "DATA_STALE",
      warnings: [
        `Market/account snapshot is stale (${ageSeconds.toFixed(0)}s > ${rules.staleDataThresholdSeconds}s). Automatic breach suspended.`,
      ],
    };
  }

  // Evaluate breaches using the lesser of balance/equity vs loss floors
  const effectiveDailyValue = Decimal.min(balance, equity);
  const breachReasons: BreachReason[] = [];
  const warnings: string[] = [];

  if (effectiveDailyValue.lessThanOrEqualTo(dailyLossFloor)) {
    breachReasons.push("DAILY_DRAWDOWN_BREACH");
  } else if (dailyUtil.greaterThanOrEqualTo(75)) {
    warnings.push(`Daily drawdown utilization is at ${dailyUtil.toFixed(1)}%.`);
  }

  if (effectiveDailyValue.lessThanOrEqualTo(maxLossFloor)) {
    breachReasons.push("MAX_DRAWDOWN_BREACH");
  } else if (maxUtil.greaterThanOrEqualTo(75)) {
    warnings.push(`Maximum drawdown utilization is at ${maxUtil.toFixed(1)}%.`);
  }

  if (
    aggregateFloatingLoss.greaterThanOrEqualTo(maxFloatingLossAllowance) &&
    maxFloatingLossAllowance.greaterThan(ZERO)
  ) {
    breachReasons.push("MAX_FLOATING_LOSS_BREACH");
  } else if (floatingUtil.greaterThanOrEqualTo(75)) {
    warnings.push(`Aggregate floating loss is at ${floatingUtil.toFixed(1)}% of limit.`);
  }

  if (breachReasons.length > 0) {
    return {
      ...base,
      status: "BREACHED",
      breached: true,
      breachReasons,
      warnings,
    };
  }

  if (warnings.length > 0) {
    return {
      ...base,
      status: "WARNING",
      warnings,
    };
  }

  return base;
}

/**
 * Deterministic payout eligibility validation using decimal.js.
 */
export function validatePayoutEligibility(
  input: PayoutEligibilityInput,
): PayoutEligibilityResult {
  const reasons: string[] = [];
  const initialBalance = d(input.initialBalance);
  const currentBalance = d(input.currentBalance);
  const currentEquity = d(input.currentEquity);
  const maxLossFloor = d(input.maxLossFloor);
  const pendingPayout = d(input.pendingPayoutAmount);
  const requested = d(input.requestedAmount);

  const minPayout = initialBalance.mul(d(input.rules.minPayoutPercent)).div(HUNDRED);
  const maxPayout = initialBalance.mul(d(input.rules.maxPayoutPercent)).div(HUNDRED);
  const realizedProfit = clampZero(currentBalance.sub(initialBalance));
  const traderSplitRatio = d(input.rules.profitSplitTraderPercent).div(HUNDRED);
  const firmSplitRatio = d(1).sub(traderSplitRatio);

  const availableAfterPending = clampZero(realizedProfit.sub(pendingPayout));
  const traderShareGross = availableAfterPending.mul(traderSplitRatio);

  if (input.accountStatus !== "ACTIVE") {
    reasons.push(`Account status must be ACTIVE (currently ${input.accountStatus}).`);
  }
  if (!input.kycApproved) {
    reasons.push("KYC verification must be approved before payout processing.");
  }
  if (input.openPositionCount > 0) {
    reasons.push("All open positions must be closed before submitting a payout request.");
  }
  if (requested.lessThan(minPayout)) {
    reasons.push(`Requested amount must be at least $${minPayout.toFixed(2)}.`);
  }
  if (requested.greaterThan(maxPayout)) {
    reasons.push(`Requested amount exceeds maximum per request of $${maxPayout.toFixed(2)}.`);
  }
  if (requested.greaterThan(availableAfterPending)) {
    reasons.push(
      `Requested amount ($${requested.toFixed(2)}) exceeds available realized profit ($${availableAfterPending.toFixed(2)}).`,
    );
  }
  const equityAfterPayout = currentEquity.sub(requested);
  if (equityAfterPayout.lessThanOrEqualTo(maxLossFloor)) {
    reasons.push("Payout would breach or remove the maximum drawdown safety cushion.");
  }

  const traderNetPayout = requested.mul(traderSplitRatio);
  const firmShareAmount = requested.mul(firmSplitRatio);

  return {
    eligible: reasons.length === 0,
    reasons,
    realizedProfit: realizedProfit.toFixed(2),
    traderShareGross: traderShareGross.toFixed(2),
    availableAfterPending: availableAfterPending.toFixed(2),
    minPayoutAmount: minPayout.toFixed(2),
    maxPayoutAmount: maxPayout.toFixed(2),
    requestedAmount: requested.toFixed(2),
    traderNetPayout: traderNetPayout.toFixed(2),
    firmShareAmount: firmShareAmount.toFixed(2),
  };
}

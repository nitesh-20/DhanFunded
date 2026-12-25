import { createTradingAdapter } from "@dhanfunded/trading-integrations";
import { evaluateAccountRisk, type RiskRuleSnapshot } from "@dhanfunded/risk-engine";

/**
 * DhanFunded Background Worker (Sandbox Entry Point)
 * Ready to be connected to BullMQ + Redis for durable provisioning,
 * periodic risk reconciliation, and transactional email dispatch.
 */
async function runWorkerHeartbeat() {
  const mode = (process.env.DHANFUNDED_MODE ?? "sandbox") as "sandbox" | "live";
  const adapter = createTradingAdapter(mode === "live" ? "live" : "sandbox");
  const sampleRules: RiskRuleSnapshot = {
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

  const now = new Date();
  const check = evaluateAccountRisk(sampleRules, {
    eventId: `hb-${now.getTime()}`,
    eventTimestamp: now,
    evaluatedAt: now,
    balance: "10000.00",
    equity: "10000.00",
    dayStartBalance: "10000.00",
    dayStartEquity: "10000.00",
    openPositions: [],
  });

  console.log(
    JSON.stringify({
      worker: "dhanfunded-worker",
      mode,
      tradingProvider: adapter.providerName,
      isSimulated: adapter.isSimulated,
      selfCheckRiskStatus: check.status,
      nextDailyResetUtc: check.nextDailyResetUtc,
    }),
  );
}

runWorkerHeartbeat().catch((err) => {
  console.error("Worker startup error:", err);
  process.exit(1);
});

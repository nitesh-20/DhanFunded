import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { createTradingAdapter } from "@dhanfunded/trading-integrations";
import { evaluateAccountRisk, type RiskRuleSnapshot } from "@dhanfunded/risk-engine";

const REDIS_URL = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

/**
 * DhanFunded Durable Background Worker (BullMQ + Redis)
 * Runs provisioning and risk-monitoring jobs with retries and exponential backoff.
 */
async function runWorker() {
  const mode = (process.env.DHANFUNDED_MODE ?? "sandbox") as "sandbox" | "live";
  const adapter = createTradingAdapter(mode === "live" ? "live" : "sandbox");
  const connection = new Redis(REDIS_URL, { maxRetriesPerRequest: null });

  const ping = await connection.ping();
  if (ping !== "PONG") {
    throw new Error(`Unexpected Redis ping response: ${ping}`);
  }

  const queueName = "dhanfunded-sandbox-jobs";
  const queue = new Queue(queueName, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 500 },
      removeOnComplete: 100,
      removeOnFail: 200,
    },
  });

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

  let completedSelfTest = false;
  const worker = new Worker(
    queueName,
    async (job) => {
      if (job.name === "risk-check") {
        const now = new Date();
        const result = evaluateAccountRisk(sampleRules, {
          eventId: `job-${job.id}`,
          eventTimestamp: now,
          evaluatedAt: now,
          balance: "10000.00",
          equity: "10000.00",
          dayStartBalance: "10000.00",
          dayStartEquity: "10000.00",
          openPositions: [],
        });
        completedSelfTest = true;
        return {
          status: result.status,
          nextDailyResetUtc: result.nextDailyResetUtc,
          provider: adapter.providerName,
        };
      }
      return { handled: true, jobName: job.name };
    },
    { connection, concurrency: 4 },
  );

  worker.on("completed", (job, result) => {
    console.log(JSON.stringify({ worker: "dhanfunded-worker", event: "job_completed", jobId: job.id, name: job.name, result }));
  });

  await queue.add("risk-check", { trigger: "startup-self-check", isSimulated: true });

  // Wait up to 3s for self-check job completion when invoked in one-shot mode
  const start = Date.now();
  while (!completedSelfTest && Date.now() - start < 3000) {
    await new Promise((r) => setTimeout(r, 100));
  }

  console.log(
    JSON.stringify({
      worker: "dhanfunded-worker",
      redis: "CONNECTED (PONG)",
      queue: queueName,
      mode,
      tradingProvider: adapter.providerName,
      isSimulated: adapter.isSimulated,
      selfCheckCompleted: completedSelfTest,
    }),
  );

  if (process.env.WORKER_ONE_SHOT === "true") {
    await worker.close();
    await queue.close();
    await connection.quit();
  }
}

runWorker().catch((err) => {
  console.error("Worker startup error:", err);
  process.exit(1);
});

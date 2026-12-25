import { describe, expect, it } from "vitest";
import { AppController } from "./app.controller";
import { signWebhookPayload } from "./security";

describe("AppController Integration (Auth, Orders, Webhooks, Ledger, Admin RBAC)", () => {
  it("runs complete sandbox trader & admin journey with balanced double-entry ledger", () => {
    const ctrl = new AppController();

    // 1. Health check keeps live flags false
    const health = ctrl.getHealth();
    expect(health.mode).toBe("sandbox");
    expect(health.livePaymentsEnabled).toBe(false);
    expect(health.liveMt5ProvisioningEnabled).toBe(false);
    expect(health.livePayoutsEnabled).toBe(false);

    // 2. Register new trader
    const reg = ctrl.register({
      fullName: "Test Trader",
      email: "journey@dhanfunded.example.com",
      password: "Password123",
      countryCode: "IN",
    });
    expect(reg.user.role).toBe("TRADER");
    const traderAuth = `Bearer ${reg.token}`;

    // 3. Create order with LAUNCH10 coupon
    const order = ctrl.createOrder(
      { tierId: "tier-10000", platform: "MT5", paymentMethod: "CARD", couponCode: "LAUNCH10", acceptRules: true },
      traderAuth,
    );
    expect(order.totalUsd).toBe("80.10");

    // 4. Reject forged webhook signature
    expect(() =>
      ctrl.handleSandboxWebhook({ eventId: "evt_bad", orderId: String(order.id), status: "SUCCEEDED" }, "bad_sig"),
    ).toThrow(/signature/i);

    // 5. Accept valid signed webhook and verify idempotency on replay
    const secret = process.env.SANDBOX_PAYMENT_WEBHOOK_SECRET ?? "sandbox_webhook_signing_secret_change_me";
    const body = { eventId: `evt_${String(order.id)}`, orderId: String(order.id), status: "SUCCEEDED" };
    const sig = signWebhookPayload(JSON.stringify(body), secret);

    const first = ctrl.handleSandboxWebhook(body, sig);
    expect(first.duplicate).toBe(false);
    expect(first.orderStatus).toBe("CONFIRMED");
    expect(first.account?.isSimulated).toBe(true);

    const replay = ctrl.handleSandboxWebhook(body, sig);
    expect(replay.duplicate).toBe(true);

    // 6. Owner can reveal encrypted credentials; unauthorized users cannot
    const creds = ctrl.getCredentials(String(first.account?.id), traderAuth);
    expect(creds.tradingPassword).toMatch(/^Sb!/);
    expect(() => ctrl.getCredentials(String(first.account?.id), undefined)).toThrow();

    // 7. Trader cannot access admin overview
    expect(() => ctrl.getAdminOverview(traderAuth)).toThrow(/Admin authorization/i);

    // 8. Admin login succeeds and can approve payout
    const adminLogin = ctrl.login({ email: "admin@dhanfunded.example.com", password: "AdminSandbox123!" });
    const adminAuth = `Bearer ${adminLogin.token}`;
    const overview = ctrl.getAdminOverview(adminAuth);
    expect(overview.registeredUsers).toBeGreaterThanOrEqual(3);

    const payout = ctrl.createPayout({
      tradingAccountId: String(first.account?.id),
      requestedAmountUsd: "200.00",
      payoutMethod: "UPI",
      destinationSummary: "trader@upi",
      idempotencyKey: "idem-test-1",
    });
    expect(payout.traderNetUsd).toBe("160.00");
    expect(payout.firmShareUsd).toBe("40.00");

    const approved = ctrl.approvePayout(String(payout.id), adminAuth);
    expect(approved.status).toBe("APPROVED");

    // 9. Double-entry ledger stays strictly balanced
    const ledger = ctrl.getLedger();
    expect(ledger.balanced).toBe(true);
    expect(ledger.totalDebitsUsd).toBe(ledger.totalCreditsUsd);

    // 10. Sandbox trading simulator: trader blocked, admin allowed, production blocked
    expect(() =>
      ctrl.simulateTradingEvent("acc-demo-10k", { scenario: "PROFIT_TRADE" }, traderAuth),
    ).toThrow(/Admin authorization/i);

    const simProfit = ctrl.simulateTradingEvent("acc-demo-10k", { scenario: "PROFIT_TRADE" }, adminAuth);
    expect(simProfit.isSimulated).toBe(true);
    expect(simProfit.account.currentBalanceUsd).toBe("10465.00");

    const simBreach = ctrl.simulateTradingEvent("acc-demo-10k", { scenario: "FLOATING_LOSS_BREACH" }, adminAuth);
    expect(simBreach.account.status).toBe("BREACHED");

    const simReinstate = ctrl.simulateTradingEvent("acc-demo-10k", { scenario: "REINSTATE" }, adminAuth);
    expect(simReinstate.account.status).toBe("ACTIVE");

    const prevMode = process.env.DHANFUNDED_MODE;
    process.env.DHANFUNDED_MODE = "production";
    try {
      expect(() =>
        ctrl.simulateTradingEvent("acc-demo-10k", { scenario: "PROFIT_TRADE" }, adminAuth),
      ).toThrow(/disabled in production/i);
      expect(() =>
        ctrl.login({ email: "admin@dhanfunded.example.com", password: "AdminSandbox123!" }),
      ).toThrow(/disabled in production/i);
      expect(() =>
        ctrl.login({ email: "demo.trader@dhanfunded.example.com", password: "SandboxDemo123!" }),
      ).toThrow(/disabled in production/i);
    } finally {
      process.env.DHANFUNDED_MODE = prevMode;
    }
    // 11. Manual UPI workflow: duplicate UTR blocked, non-admin blocked, admin approves once
    const upiOrder = ctrl.createOrder(
      { tierId: "tier-2500", platform: "MT5", paymentMethod: "UPI", acceptRules: true },
      traderAuth,
    );
    expect(upiOrder.totalUsd).toBe("1.00");

    const sub = ctrl.submitUpiPayment({
      orderId: String(upiOrder.id),
      utrNumber: "UTR123456789",
      payerEmail: "journey@dhanfunded.example.com",
    });
    expect(sub.status).toBe("PENDING_VERIFICATION");

    // Duplicate UTR must fail
    expect(() =>
      ctrl.submitUpiPayment({ orderId: String(upiOrder.id), utrNumber: "UTR123456789" }),
    ).toThrow(/Duplicate UTR/i);

    // Trader cannot approve own UPI submission
    expect(() => ctrl.approveUpiSubmission(String(sub.id), traderAuth)).toThrow(/Admin authorization/i);

    // Admin approves exactly once
    const firstApprove = ctrl.approveUpiSubmission(String(sub.id), adminAuth);
    expect(firstApprove.duplicate).toBe(false);
    expect(firstApprove.submission.status).toBe("APPROVED");

    const secondApprove = ctrl.approveUpiSubmission(String(sub.id), adminAuth);
    expect(secondApprove.duplicate).toBe(true);
  });
});

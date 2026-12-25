import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { Decimal } from "decimal.js";
import crypto, { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  decryptCredential,
  encryptCredential,
  hashPassword,
  signWebhookPayload,
  verifyPassword,
  verifyWebhookSignature,
  type EncryptedPayload,
} from "./security";

interface Tier {
  id: string;
  sku: string;
  name: string;
  accountSizeUsd: number;
  feeUsd: number;
  dailyDrawdownUsd: number;
  maxDrawdownUsd: number;
  maxFloatingLossUsd: number;
  minPayoutUsd: number;
  maxPayoutUsd: number;
  popular?: boolean;
  isLaunchOffer?: boolean;
}

interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  role: "TRADER" | "SUPER_ADMIN" | "FINANCE_MANAGER" | "RISK_MANAGER" | "SUPPORT_AGENT";
  countryCode: string;
  passwordHash: string;
  kycStatus: "NOT_SUBMITTED" | "APPROVED";
  createdAt: string;
}

interface StoredAccount {
  id: string;
  userId: string;
  orderId: string;
  loginId: string;
  server: string;
  platform: string;
  provider: "SANDBOX_SIMULATOR";
  isSimulated: true;
  status: "ACTIVE" | "BREACHED" | "SUSPENDED";
  tierName: string;
  initialBalanceUsd: string;
  currentBalanceUsd: string;
  currentEquityUsd: string;
  dailyDdLimitUsd: string;
  maxDdLimitUsd: string;
  floatingLossLimitUsd: string;
  encryptedTrading: EncryptedPayload;
  encryptedInvestor: EncryptedPayload;
  provisionedAt: string;
}

interface LedgerEntry {
  id: string;
  journalId: string;
  accountCode: string;
  type: "DEBIT" | "CREDIT";
  amountUsd: string;
  description: string;
  referenceId: string;
  postedAt: string;
}

interface AuditRecord {
  id: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

const TIERS: Tier[] = [
  { id: "tier-1500", sku: "DHAN-INST-1500", name: "Dhan Instant $1,500", accountSizeUsd: 1500, feeUsd: 19, dailyDrawdownUsd: 45, maxDrawdownUsd: 60, maxFloatingLossUsd: 15, minPayoutUsd: 15, maxPayoutUsd: 45 },
  { id: "tier-2500", sku: "DHAN-INST-2500", name: "Dhan Instant $2,500 (Launch Offer)", accountSizeUsd: 2500, feeUsd: 1, dailyDrawdownUsd: 75, maxDrawdownUsd: 100, maxFloatingLossUsd: 25, minPayoutUsd: 25, maxPayoutUsd: 75, isLaunchOffer: true },
  { id: "tier-5000", sku: "DHAN-INST-5000", name: "Dhan Instant $5,000", accountSizeUsd: 5000, feeUsd: 49, dailyDrawdownUsd: 150, maxDrawdownUsd: 200, maxFloatingLossUsd: 50, minPayoutUsd: 50, maxPayoutUsd: 150 },
  { id: "tier-10000", sku: "DHAN-INST-10000", name: "Dhan Instant $10,000", accountSizeUsd: 10000, feeUsd: 89, dailyDrawdownUsd: 300, maxDrawdownUsd: 400, maxFloatingLossUsd: 100, minPayoutUsd: 100, maxPayoutUsd: 300, popular: true },
  { id: "tier-25000", sku: "DHAN-INST-25000", name: "Dhan Instant $25,000", accountSizeUsd: 25000, feeUsd: 199, dailyDrawdownUsd: 750, maxDrawdownUsd: 1000, maxFloatingLossUsd: 250, minPayoutUsd: 250, maxPayoutUsd: 750 },
  { id: "tier-50000", sku: "DHAN-INST-50000", name: "Dhan Instant $50,000", accountSizeUsd: 50000, feeUsd: 349, dailyDrawdownUsd: 1500, maxDrawdownUsd: 2000, maxFloatingLossUsd: 500, minPayoutUsd: 500, maxPayoutUsd: 1500 },
  { id: "tier-100000", sku: "DHAN-INST-100000", name: "Dhan Instant $100,000", accountSizeUsd: 100000, feeUsd: 599, dailyDrawdownUsd: 3000, maxDrawdownUsd: 4000, maxFloatingLossUsd: 1000, minPayoutUsd: 1000, maxPayoutUsd: 3000 },
];

const COUPONS: Record<string, number> = { LAUNCH10: 10, TRADER5: 5 };
const TOKEN_SECRET = process.env.JWT_ACCESS_SECRET ?? "dhanfunded-sandbox-token-secret";

function createToken(user: StoredUser): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: user.id, email: user.email, role: user.role, iat: Date.now() }),
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function parseToken(authHeader?: string): { sub: string; email: string; role: string } | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

// Seeded sandbox users (strictly disabled in production mode)
const users = new Map<string, StoredUser>();
const isProduction = () => (process.env.DHANFUNDED_MODE ?? "sandbox") === "production";

const demoTrader: StoredUser = {
  id: "usr-demo-trader",
  email: "demo.trader@dhanfunded.example.com",
  fullName: "Demo Trader (Sandbox)",
  role: "TRADER",
  countryCode: "IN",
  passwordHash: hashPassword("SandboxDemo123!"),
  kycStatus: "APPROVED",
  createdAt: new Date().toISOString(),
};
const demoAdmin: StoredUser = {
  id: "usr-demo-admin",
  email: "admin@dhanfunded.example.com",
  fullName: "Sandbox Super Admin",
  role: "SUPER_ADMIN",
  countryCode: "IN",
  passwordHash: hashPassword("AdminSandbox123!"),
  kycStatus: "APPROVED",
  createdAt: new Date().toISOString(),
};
if (!isProduction()) {
  users.set(demoTrader.email, demoTrader);
  users.set(demoAdmin.email, demoAdmin);
}

const orders = new Map<string, Record<string, unknown>>();
const processedWebhookEvents = new Set<string>();
const upiSubmissions = new Map<string, Record<string, unknown>>();
const usedUtrs = new Set<string>();
const accounts = new Map<string, StoredAccount>();
const payouts = new Map<string, Record<string, unknown>>();
const tickets = new Map<string, Record<string, unknown>>();
const ledger: LedgerEntry[] = [];
const auditLogs: AuditRecord[] = [];

function postDoubleEntry(
  debitCode: string,
  creditCode: string,
  amountUsd: string,
  description: string,
  referenceId: string,
) {
  const journalId = `jrn_${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  ledger.push(
    { id: `le_${randomUUID().slice(0, 8)}`, journalId, accountCode: debitCode, type: "DEBIT", amountUsd, description, referenceId, postedAt: now },
    { id: `le_${randomUUID().slice(0, 8)}`, journalId, accountCode: creditCode, type: "CREDIT", amountUsd, description, referenceId, postedAt: now },
  );
}

function recordAudit(actorId: string, action: string, targetType: string, targetId: string, metadata?: Record<string, unknown>) {
  auditLogs.unshift({
    id: `aud_${randomUUID().slice(0, 8)}`,
    actorId,
    action,
    targetType,
    targetId,
    metadata,
    createdAt: new Date().toISOString(),
  });
}

// Seed one demo sandbox account with encrypted credentials
const seededAccount: StoredAccount = {
  id: "acc-demo-10k",
  userId: demoTrader.id,
  orderId: "ord-demo-seed",
  loginId: "DFSIM-482910",
  server: "DhanFunded-Sandbox-01",
  platform: "MT5 (Sandbox)",
  provider: "SANDBOX_SIMULATOR",
  isSimulated: true,
  status: "ACTIVE",
  tierName: "Dhan Instant $10,000",
  initialBalanceUsd: "10000.00",
  currentBalanceUsd: "10315.00",
  currentEquityUsd: "10298.00",
  dailyDdLimitUsd: "300.00",
  maxDdLimitUsd: "400.00",
  floatingLossLimitUsd: "100.00",
  encryptedTrading: encryptCredential("Sb!DemoOnly94"),
  encryptedInvestor: encryptCredential("Ro!Investor94"),
  provisionedAt: new Date().toISOString(),
};
accounts.set(seededAccount.id, seededAccount);
postDoubleEntry("CASH_SANDBOX", "REV_ACCOUNT_FEES", "89.00", "Seeded sandbox purchase ($10,000)", "ord-demo-seed");
recordAudit("system", "SEED_SANDBOX_ACCOUNT", "TradingAccount", seededAccount.id, { isSimulated: true });

@Controller("api/v1")
export class AppController {
  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "dhanfunded-api",
      mode: process.env.DHANFUNDED_MODE ?? "sandbox",
      livePaymentsEnabled: process.env.ENABLE_LIVE_PAYMENTS === "true",
      liveMt5ProvisioningEnabled: process.env.ENABLE_LIVE_MT5_PROVISIONING === "true",
      livePayoutsEnabled: process.env.ENABLE_LIVE_PAYOUTS === "true",
      timestamp: new Date().toISOString(),
    };
  }

  // =========================================================================
  // Auth
  // =========================================================================
  @Post("auth/register")
  register(@Body() body: { fullName?: string; email?: string; password?: string; countryCode?: string }) {
    const email = (body.email ?? "").trim().toLowerCase();
    if (!email || !body.fullName || !body.password || body.password.length < 8) {
      throw new HttpException({ message: "Valid name, email, and password (8+ chars) required." }, HttpStatus.BAD_REQUEST);
    }
    if (users.has(email)) {
      throw new HttpException({ message: "An account with this email already exists." }, HttpStatus.CONFLICT);
    }
    const user: StoredUser = {
      id: `usr_${randomUUID().slice(0, 8)}`,
      email,
      fullName: body.fullName.trim(),
      role: "TRADER",
      countryCode: (body.countryCode ?? "IN").toUpperCase(),
      passwordHash: hashPassword(body.password),
      kycStatus: "NOT_SUBMITTED",
      createdAt: new Date().toISOString(),
    };
    users.set(email, user);
    recordAudit(user.id, "USER_REGISTERED", "User", user.id, { email });
    return {
      token: createToken(user),
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, kycStatus: user.kycStatus },
    };
  }

  @Post("auth/login")
  @HttpCode(200)
  login(@Body() body: { email?: string; password?: string }) {
    const email = (body.email ?? "").trim().toLowerCase();
    if (
      isProduction() &&
      (email === "admin@dhanfunded.example.com" || email === "demo.trader@dhanfunded.example.com")
    ) {
      throw new HttpException(
        { message: "Sandbox demo credentials are strictly disabled in production mode." },
        HttpStatus.FORBIDDEN,
      );
    }
    const user = users.get(email);
    if (!user || !body.password || !verifyPassword(body.password, user.passwordHash)) {
      throw new HttpException({ message: "Invalid email or password." }, HttpStatus.UNAUTHORIZED);
    }
    recordAudit(user.id, "USER_LOGIN", "User", user.id);
    return {
      token: createToken(user),
      user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, kycStatus: user.kycStatus },
    };
  }

  @Get("auth/me")
  getMe(@Headers("authorization") authHeader?: string) {
    const claims = parseToken(authHeader);
    if (!claims) throw new HttpException({ message: "Unauthorized." }, HttpStatus.UNAUTHORIZED);
    const user = users.get(claims.email);
    if (!user) throw new HttpException({ message: "User not found." }, HttpStatus.NOT_FOUND);
    return { id: user.id, email: user.email, fullName: user.fullName, role: user.role, kycStatus: user.kycStatus };
  }

  // =========================================================================
  // Catalog, Coupons & Orders
  // =========================================================================
  @Get("products")
  getProducts() {
    return {
      productFamily: "Dhan Instant",
      isConfigurableBusinessAssumption: true,
      mode: "sandbox",
      tiers: TIERS,
    };
  }

  @Post("coupons/validate")
  validateCoupon(@Body() body: { code?: string; feeUsd?: number }) {
    const code = (body.code ?? "").trim().toUpperCase();
    const discountPercent = COUPONS[code];
    if (!discountPercent) {
      throw new HttpException({ message: "Invalid or expired coupon code." }, HttpStatus.NOT_FOUND);
    }
    const base = new Decimal(body.feeUsd ?? 0);
    const discount = base.mul(discountPercent).div(100);
    return {
      valid: true,
      code,
      discountPercent,
      discountUsd: discount.toFixed(2),
      finalUsd: base.sub(discount).toFixed(2),
    };
  }

  @Post("orders")
  createOrder(
    @Body()
    body: {
      tierId?: string;
      platform?: string;
      paymentMethod?: string;
      couponCode?: string;
      acceptRules?: boolean;
    },
    @Headers("authorization") authHeader?: string,
  ) {
    if (!body.acceptRules) {
      throw new HttpException({ message: "Trading rules must be accepted before checkout." }, HttpStatus.BAD_REQUEST);
    }
    const tier = TIERS.find((t) => t.id === body.tierId);
    if (!tier) throw new HttpException({ message: "Selected tier not found." }, HttpStatus.NOT_FOUND);

    const claims = parseToken(authHeader);
    const subtotal = new Decimal(tier.feeUsd);
    const code = body.couponCode?.trim().toUpperCase();
    const discountPct = code && COUPONS[code] ? COUPONS[code] : 0;
    const discount = subtotal.mul(discountPct).div(100);
    const total = subtotal.sub(discount);

    const id = `ord_${randomUUID().slice(0, 8)}`;
    const order = {
      id,
      userId: claims?.sub ?? demoTrader.id,
      orderNumber: `DF-${Date.now().toString().slice(-6)}`,
      tierId: tier.id,
      tierName: tier.name,
      accountSizeUsd: tier.accountSizeUsd,
      dailyDdLimitUsd: tier.dailyDrawdownUsd.toFixed(2),
      maxDdLimitUsd: tier.maxDrawdownUsd.toFixed(2),
      floatingLossLimitUsd: tier.maxFloatingLossUsd.toFixed(2),
      platform: body.platform ?? "MT5",
      paymentMethod: body.paymentMethod ?? "CARD",
      subtotalUsd: subtotal.toFixed(2),
      discountUsd: discount.toFixed(2),
      totalUsd: total.toFixed(2),
      status: "PENDING",
      provider: "SANDBOX",
      ruleVersion: "dhan-instant-v1.0",
      isSimulated: true,
      createdAt: new Date().toISOString(),
    };
    orders.set(id, order);
    recordAudit(String(order.userId), "ORDER_CREATED", "Order", id, { totalUsd: order.totalUsd });
    return order;
  }

  @Post("orders/:id/sandbox-pay")
  @HttpCode(200)
  triggerSandboxPayment(@Param("id") orderId: string) {
    const secret = process.env.SANDBOX_PAYMENT_WEBHOOK_SECRET ?? "sandbox_webhook_signing_secret_change_me";
    const payload = { eventId: `evt_sb_${orderId}`, orderId, status: "SUCCEEDED" };
    const sig = signWebhookPayload(JSON.stringify(payload), secret);
    return this.handleSandboxWebhook(payload, sig);
  }

  @Post("webhooks/payments/sandbox")
  @HttpCode(200)
  handleSandboxWebhook(
    @Body() body: { eventId?: string; orderId?: string; status?: string },
    @Headers("x-dhanfunded-signature") signature?: string,
  ) {
    const secret = process.env.SANDBOX_PAYMENT_WEBHOOK_SECRET ?? "sandbox_webhook_signing_secret_change_me";
    const raw = JSON.stringify(body);
    if (!signature || !verifyWebhookSignature(raw, signature, secret)) {
      throw new HttpException({ message: "Invalid webhook signature." }, HttpStatus.UNAUTHORIZED);
    }
    if (!body.eventId || !body.orderId) {
      throw new HttpException({ message: "Missing eventId or orderId." }, HttpStatus.BAD_REQUEST);
    }
    if (processedWebhookEvents.has(body.eventId)) {
      return { received: true, duplicate: true, eventId: body.eventId };
    }
    processedWebhookEvents.add(body.eventId);

    const order = orders.get(body.orderId);
    if (!order) throw new HttpException({ message: "Order not found." }, HttpStatus.NOT_FOUND);

    if (body.status === "SUCCEEDED") {
      order.status = "CONFIRMED";
      const loginId = `DFSIM-${Math.floor(100000 + Math.random() * 899999)}`;
      const account: StoredAccount = {
        id: `acc_${randomUUID().slice(0, 8)}`,
        userId: String(order.userId),
        orderId: body.orderId,
        loginId,
        server: "DhanFunded-Sandbox-01",
        platform: `${String(order.platform)} (Sandbox)`,
        provider: "SANDBOX_SIMULATOR",
        isSimulated: true,
        status: "ACTIVE",
        tierName: String(order.tierName),
        initialBalanceUsd: new Decimal(String(order.accountSizeUsd)).toFixed(2),
        currentBalanceUsd: new Decimal(String(order.accountSizeUsd)).toFixed(2),
        currentEquityUsd: new Decimal(String(order.accountSizeUsd)).toFixed(2),
        dailyDdLimitUsd: String(order.dailyDdLimitUsd),
        maxDdLimitUsd: String(order.maxDdLimitUsd),
        floatingLossLimitUsd: String(order.floatingLossLimitUsd),
        encryptedTrading: encryptCredential(`Sb!${randomUUID().slice(0, 8)}`),
        encryptedInvestor: encryptCredential(`Ro!${randomUUID().slice(0, 8)}`),
        provisionedAt: new Date().toISOString(),
      };
      accounts.set(account.id, account);
      postDoubleEntry("CASH_SANDBOX", "REV_ACCOUNT_FEES", String(order.totalUsd), `Sandbox purchase ${String(order.orderNumber)}`, body.orderId);
      recordAudit("webhook:sandbox", "ACCOUNT_PROVISIONED", "TradingAccount", account.id, { loginId, orderId: body.orderId });
      return {
        received: true,
        duplicate: false,
        orderStatus: "CONFIRMED",
        account: this.sanitizeAccount(account),
      };
    }

    order.status = "FAILED";
    return { received: true, duplicate: false, orderStatus: "FAILED" };
  }

  private sanitizeAccount(a: StoredAccount) {
    return {
      id: a.id,
      userId: a.userId,
      orderId: a.orderId,
      loginId: a.loginId,
      server: a.server,
      platform: a.platform,
      provider: a.provider,
      isSimulated: a.isSimulated,
      status: a.status,
      tierName: a.tierName,
      initialBalanceUsd: a.initialBalanceUsd,
      currentBalanceUsd: a.currentBalanceUsd,
      currentEquityUsd: a.currentEquityUsd,
      dailyDdLimitUsd: a.dailyDdLimitUsd,
      maxDdLimitUsd: a.maxDdLimitUsd,
      floatingLossLimitUsd: a.floatingLossLimitUsd,
      provisionedAt: a.provisionedAt,
    };
  }

  @Get("accounts")
  listAccounts() {
    return {
      isSimulated: true,
      accounts: Array.from(accounts.values()).map((a) => this.sanitizeAccount(a)),
    };
  }

  @Get("accounts/:id/credentials")
  getCredentials(@Param("id") id: string, @Headers("authorization") authHeader?: string) {
    const claims = parseToken(authHeader);
    if (!claims) throw new HttpException({ message: "Authentication required to reveal credentials." }, HttpStatus.UNAUTHORIZED);
    const account = accounts.get(id);
    if (!account) throw new HttpException({ message: "Account not found." }, HttpStatus.NOT_FOUND);
    if (claims.role !== "SUPER_ADMIN" && claims.sub !== account.userId) {
      throw new HttpException({ message: "Forbidden." }, HttpStatus.FORBIDDEN);
    }
    recordAudit(claims.sub, "CREDENTIAL_REVEALED", "TradingAccount", account.id);
    return {
      loginId: account.loginId,
      server: account.server,
      isSimulated: true,
      tradingPassword: decryptCredential(account.encryptedTrading),
      investorPassword: decryptCredential(account.encryptedInvestor),
    };
  }

  // =========================================================================
  // Payouts & Double-Entry Ledger
  // =========================================================================
  @Get("payouts")
  listPayouts(@Query("status") status?: string) {
    const list = Array.from(payouts.values());
    return { isSimulated: true, payouts: status ? list.filter((p) => p.status === status) : list };
  }

  @Post("payouts")
  createPayout(
    @Body()
    body: {
      tradingAccountId?: string;
      requestedAmountUsd?: string;
      payoutMethod?: string;
      destinationSummary?: string;
      idempotencyKey?: string;
    },
  ) {
    const amount = new Decimal(body.requestedAmountUsd ?? "0");
    if (amount.lessThanOrEqualTo(0)) {
      throw new HttpException({ message: "Invalid payout amount." }, HttpStatus.BAD_REQUEST);
    }
    const acct = accounts.get(body.tradingAccountId ?? "acc-demo-10k");
    if (!acct) throw new HttpException({ message: "Trading account not found." }, HttpStatus.NOT_FOUND);
    const min = new Decimal(acct.initialBalanceUsd).mul("0.01");
    const max = new Decimal(acct.initialBalanceUsd).mul("0.03");
    if (amount.lessThan(min) || amount.greaterThan(max)) {
      throw new HttpException(
        { message: `Payout must be between $${min.toFixed(2)} and $${max.toFixed(2)} (1%–3% of initial balance).` },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (body.idempotencyKey) {
      const existing = Array.from(payouts.values()).find((p) => p.idempotencyKey === body.idempotencyKey);
      if (existing) return existing;
    }

    const traderNet = amount.mul("0.8");
    const firmShare = amount.mul("0.2");
    const payout = {
      id: `pay_${randomUUID().slice(0, 8)}`,
      tradingAccountId: acct.id,
      loginId: acct.loginId,
      status: "REQUESTED",
      requestedAmountUsd: amount.toFixed(2),
      traderNetUsd: traderNet.toFixed(2),
      firmShareUsd: firmShare.toFixed(2),
      payoutMethod: body.payoutMethod ?? "BANK_TRANSFER",
      destinationSummary: body.destinationSummary ?? "Verified Sandbox Destination",
      idempotencyKey: body.idempotencyKey ?? `idem_${randomUUID().slice(0, 8)}`,
      isSimulated: true,
      requestedAt: new Date().toISOString(),
    };
    payouts.set(payout.id, payout);
    postDoubleEntry("EXP_TRADER_PAYOUTS", "LIAB_TRADER_PAYOUTS", traderNet.toFixed(2), `Payout reservation ${payout.id}`, payout.id);
    recordAudit(acct.userId, "PAYOUT_REQUESTED", "PayoutRequest", payout.id, { requestedAmountUsd: payout.requestedAmountUsd });
    return payout;
  }

  @Get("ledger")
  getLedger() {
    let debits = new Decimal(0);
    let credits = new Decimal(0);
    for (const e of ledger) {
      if (e.type === "DEBIT") debits = debits.add(e.amountUsd);
      else credits = credits.add(e.amountUsd);
    }
    return {
      balanced: debits.equals(credits),
      totalDebitsUsd: debits.toFixed(2),
      totalCreditsUsd: credits.toFixed(2),
      entries: ledger,
    };
  }

  // =========================================================================
  // Support Tickets
  // =========================================================================
  @Get("support/tickets")
  listTickets() {
    return { tickets: Array.from(tickets.values()) };
  }

  @Post("support/tickets")
  createTicket(@Body() body: { subject?: string; category?: string; email?: string; message?: string }) {
    if (!body.subject || !body.message) {
      throw new HttpException({ message: "Subject and message are required." }, HttpStatus.BAD_REQUEST);
    }
    const ticket = {
      id: `tkt_${randomUUID().slice(0, 8)}`,
      subject: body.subject,
      category: body.category ?? "GENERAL",
      email: body.email ?? "anonymous@dhanfunded.example.com",
      message: body.message,
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };
    tickets.set(ticket.id, ticket);
    recordAudit("user", "SUPPORT_TICKET_CREATED", "SupportTicket", ticket.id);
    return ticket;
  }

  // =========================================================================
  // Admin Portal Endpoints (RBAC enforced)
  // =========================================================================
  private requireAdmin(authHeader?: string) {
    const claims = parseToken(authHeader);
    if (!claims) throw new HttpException({ message: "Authentication required." }, HttpStatus.UNAUTHORIZED);
    if (!["SUPER_ADMIN", "FINANCE_MANAGER", "RISK_MANAGER"].includes(claims.role)) {
      throw new HttpException({ message: "Admin authorization required." }, HttpStatus.FORBIDDEN);
    }
    return claims;
  }

  @Get("admin/overview")
  getAdminOverview(@Headers("authorization") authHeader?: string) {
    this.requireAdmin(authHeader);
    return {
      mode: "sandbox",
      livePaymentsEnabled: false,
      liveMt5ProvisioningEnabled: false,
      livePayoutsEnabled: false,
      registeredUsers: users.size,
      activeAccounts: accounts.size,
      totalOrders: orders.size,
      pendingPayouts: Array.from(payouts.values()).filter((p) => p.status === "REQUESTED").length,
      openTickets: tickets.size,
      ledgerEntries: ledger.length,
    };
  }

  @Get("admin/users")
  getAdminUsers(@Headers("authorization") authHeader?: string) {
    this.requireAdmin(authHeader);
    return {
      users: Array.from(users.values()).map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        kycStatus: u.kycStatus,
        createdAt: u.createdAt,
      })),
    };
  }

  @Get("admin/audit-logs")
  getAdminAuditLogs(@Headers("authorization") authHeader?: string) {
    this.requireAdmin(authHeader);
    return { logs: auditLogs.slice(0, 100) };
  }

  @Post("admin/payouts/:id/approve")
  @HttpCode(200)
  approvePayout(@Param("id") id: string, @Headers("authorization") authHeader?: string) {
    const claims = this.requireAdmin(authHeader);
    const payout = payouts.get(id);
    if (!payout) throw new HttpException({ message: "Payout not found." }, HttpStatus.NOT_FOUND);
    payout.status = "APPROVED";
    recordAudit(claims.sub, "PAYOUT_APPROVED", "PayoutRequest", id);
    return payout;
  }

  @Post("admin/payouts/:id/reject")
  @HttpCode(200)
  rejectPayout(@Param("id") id: string, @Body() body: { reason?: string }, @Headers("authorization") authHeader?: string) {
    const claims = this.requireAdmin(authHeader);
    const payout = payouts.get(id);
    if (!payout) throw new HttpException({ message: "Payout not found." }, HttpStatus.NOT_FOUND);
    payout.status = "REJECTED";
    payout.rejectionReason = body.reason ?? "Compliance review rejection";
    recordAudit(claims.sub, "PAYOUT_REJECTED", "PayoutRequest", id, { reason: payout.rejectionReason });
    return payout;
  }

  /**
   * Sandbox-only Trading Simulator control endpoint for testing risk rules,
   * breaches, daily resets, and reinstatement. Strictly disabled in production.
   */
  @Post("admin/accounts/:id/simulate")
  @HttpCode(200)
  simulateTradingEvent(
    @Param("id") id: string,
    @Body() body: { scenario?: string },
    @Headers("authorization") authHeader?: string,
  ) {
    if ((process.env.DHANFUNDED_MODE ?? "sandbox") === "production") {
      throw new HttpException(
        { message: "Simulation controls are strictly disabled in production mode." },
        HttpStatus.FORBIDDEN,
      );
    }
    const claims = this.requireAdmin(authHeader);
    const account = accounts.get(id);
    if (!account) throw new HttpException({ message: "Trading account not found." }, HttpStatus.NOT_FOUND);

    const bal = new Decimal(account.currentBalanceUsd);
    const init = new Decimal(account.initialBalanceUsd);
    const dailyLim = new Decimal(account.dailyDdLimitUsd);
    const maxLim = new Decimal(account.maxDdLimitUsd);
    const scenario = String(body.scenario ?? "PROFIT_TRADE").toUpperCase();

    let note = "";
    if (scenario === "PROFIT_TRADE") {
      account.currentBalanceUsd = bal.add(150).toFixed(2);
      account.currentEquityUsd = bal.add(150).toFixed(2);
      note = "Simulated profitable trade (+$150.00)";
    } else if (scenario === "LOSS_TRADE") {
      account.currentBalanceUsd = bal.sub(100).toFixed(2);
      account.currentEquityUsd = bal.sub(100).toFixed(2);
      note = "Simulated losing trade (-$100.00)";
    } else if (scenario === "FLOATING_LOSS_BREACH") {
      const floatLim = new Decimal(account.floatingLossLimitUsd);
      account.currentEquityUsd = bal.sub(floatLim).toFixed(2);
      account.status = "BREACHED";
      note = `Aggregate floating loss reached $${floatLim.toFixed(2)} (1% breach)`;
    } else if (scenario === "DAILY_DD_BREACH") {
      account.currentEquityUsd = bal.sub(dailyLim).toFixed(2);
      account.status = "BREACHED";
      note = `Daily drawdown reached $${dailyLim.toFixed(2)} (3% breach)`;
    } else if (scenario === "MAX_DD_BREACH") {
      account.currentBalanceUsd = init.sub(maxLim).toFixed(2);
      account.currentEquityUsd = init.sub(maxLim).toFixed(2);
      account.status = "BREACHED";
      note = `Static max drawdown reached $${maxLim.toFixed(2)} (4% breach)`;
    } else if (scenario === "DAILY_RESET") {
      note = `Daily reference reset to max(balance, equity) = $${Decimal.max(account.currentBalanceUsd, account.currentEquityUsd).toFixed(2)} UTC`;
    } else if (scenario === "REINSTATE") {
      account.status = "ACTIVE";
      account.currentEquityUsd = account.currentBalanceUsd;
      note = "Account reinstated to ACTIVE by authorized admin";
    } else {
      throw new HttpException({ message: `Unknown scenario: ${scenario}` }, HttpStatus.BAD_REQUEST);
    }

    recordAudit(claims.sub, `SIMULATE_${scenario}`, "TradingAccount", id, { note, isSimulated: true });
    return {
      isSimulated: true,
      scenario,
      note,
      account: this.sanitizeAccount(account),
    };
  }

  // =========================================================================
  // Manual UPI Verification & Persistent Settings (gitignored local storage)
  // Personal QR images and UPI IDs are NEVER committed to GitHub.
  // =========================================================================
  private getUpiStorePath(): string {
    return path.resolve(process.cwd(), "data/private-payments/upi-settings.json");
  }

  private loadUpiSettings(): {
    enabled: boolean;
    upiId: string;
    recipientName: string;
    usdToInrRate: string;
    promoFixedInr: string;
    instructions: string;
    qrImageDataUrl: string | null;
    updatedAt: string | null;
  } {
    const filePath = this.getUpiStorePath();
    if (fs.existsSync(filePath)) {
      try {
        return JSON.parse(fs.readFileSync(filePath, "utf8"));
      } catch {
        // fall through to safe defaults
      }
    }
    return {
      enabled: true,
      upiId: process.env.SANDBOX_UPI_ID ?? "",
      recipientName: process.env.SANDBOX_UPI_RECIPIENT ?? "",
      usdToInrRate: process.env.UPI_USD_TO_INR_RATE ?? "84",
      promoFixedInr: process.env.UPI_PROMO_FIXED_INR ?? "84",
      instructions:
        "Scan the QR code or copy the UPI ID to complete your transfer, then submit the 12-digit UTR / transaction reference below for verification.",
      qrImageDataUrl: null,
      updatedAt: null,
    };
  }

  @Get("payments/upi/config")
  getUpiConfig() {
    const settings = this.loadUpiSettings();
    return {
      mode: process.env.DHANFUNDED_MODE ?? "sandbox",
      enabled: settings.enabled,
      configured: Boolean(settings.upiId || settings.qrImageDataUrl),
      upiId: settings.upiId,
      recipientName: settings.recipientName,
      usdToInrRate: settings.usdToInrRate,
      promoFixedInr: settings.promoFixedInr,
      instructions: settings.instructions,
      qrImageDataUrl: settings.qrImageDataUrl,
      updatedAt: settings.updatedAt,
      livePaymentsEnabled: process.env.ENABLE_LIVE_PAYMENTS === "true",
    };
  }

  @Put("admin/payments/upi/settings")
  saveUpiSettings(
    @Body()
    body: {
      enabled?: boolean;
      upiId?: string;
      recipientName?: string;
      usdToInrRate?: string;
      promoFixedInr?: string;
      instructions?: string;
      qrImageDataUrl?: string | null;
    },
    @Headers("authorization") authHeader?: string,
  ) {
    const claims = this.requireAdmin(authHeader);
    const current = this.loadUpiSettings();

    if (
      body.qrImageDataUrl &&
      !/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(body.qrImageDataUrl)
    ) {
      throw new HttpException(
        { message: "QR code image must be a valid PNG, JPG, or WEBP image." },
        HttpStatus.BAD_REQUEST,
      );
    }

    const updated = {
      enabled: typeof body.enabled === "boolean" ? body.enabled : current.enabled,
      upiId: typeof body.upiId === "string" ? body.upiId.trim() : current.upiId,
      recipientName:
        typeof body.recipientName === "string"
          ? body.recipientName.trim()
          : current.recipientName,
      usdToInrRate:
        typeof body.usdToInrRate === "string" && Number(body.usdToInrRate) > 0
          ? body.usdToInrRate.trim()
          : current.usdToInrRate,
      promoFixedInr:
        typeof body.promoFixedInr === "string" && Number(body.promoFixedInr) > 0
          ? body.promoFixedInr.trim()
          : current.promoFixedInr,
      instructions:
        typeof body.instructions === "string"
          ? body.instructions.trim()
          : current.instructions,
      qrImageDataUrl:
        body.qrImageDataUrl === undefined ? current.qrImageDataUrl : body.qrImageDataUrl,
      updatedAt: new Date().toISOString(),
    };

    const filePath = this.getUpiStorePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), "utf8");

    recordAudit(claims.sub, "UPI_SETTINGS_UPDATED", "PaymentConfig", "manual-upi", {
      enabled: updated.enabled,
      hasQr: Boolean(updated.qrImageDataUrl),
      usdToInrRate: updated.usdToInrRate,
      promoFixedInr: updated.promoFixedInr,
    });

    return { saved: true, settings: updated };
  }

  @Post("payments/upi/submit")
  @HttpCode(201)
  submitUpiPayment(
    @Body() body: { orderId?: string; utrNumber?: string; receiptNote?: string; payerEmail?: string },
  ) {
    const orderId = (body.orderId ?? "").trim();
    const utr = (body.utrNumber ?? "").trim().toUpperCase();
    if (!orderId || utr.length < 6) {
      throw new HttpException({ message: "Valid orderId and UTR/transaction reference (6+ chars) required." }, HttpStatus.BAD_REQUEST);
    }
    const order = orders.get(orderId);
    if (!order) throw new HttpException({ message: "Order not found." }, HttpStatus.NOT_FOUND);
    if (usedUtrs.has(utr)) {
      throw new HttpException({ message: "Duplicate UTR detected. This transaction reference has already been submitted." }, HttpStatus.CONFLICT);
    }

    usedUtrs.add(utr);
    order.status = "PENDING_VERIFICATION";
    const submission = {
      id: `upi_${randomUUID().slice(0, 8)}`,
      orderId,
      orderNumber: order.orderNumber,
      tierName: order.tierName,
      expectedUsd: order.totalUsd,
      utrNumber: utr,
      receiptNote: body.receiptNote ?? "",
      payerEmail: body.payerEmail ?? "sandbox-trader@example.com",
      status: "PENDING_VERIFICATION",
      isSimulated: true,
      submittedAt: new Date().toISOString(),
    };
    upiSubmissions.set(submission.id, submission);
    recordAudit("user", "UPI_UTR_SUBMITTED", "UpiSubmission", submission.id, { orderId, utr });
    return submission;
  }

  @Get("admin/upi-submissions")
  listUpiSubmissions(@Headers("authorization") authHeader?: string) {
    this.requireAdmin(authHeader);
    return { submissions: Array.from(upiSubmissions.values()) };
  }

  @Post("admin/upi-submissions/:id/approve")
  @HttpCode(200)
  approveUpiSubmission(@Param("id") id: string, @Headers("authorization") authHeader?: string) {
    const claims = this.requireAdmin(authHeader);
    const sub = upiSubmissions.get(id);
    if (!sub) throw new HttpException({ message: "UPI submission not found." }, HttpStatus.NOT_FOUND);
    if (sub.status === "APPROVED") {
      return { duplicate: true, submission: sub };
    }

    const orderId = String(sub.orderId);
    const order = orders.get(orderId);
    if (!order) throw new HttpException({ message: "Associated order not found." }, HttpStatus.NOT_FOUND);

    sub.status = "APPROVED";
    sub.reviewedBy = claims.email;
    sub.reviewedAt = new Date().toISOString();
    order.status = "CONFIRMED";

    // Trigger exactly-once sandbox account provisioning via HMAC-signed internal webhook
    const secret = process.env.SANDBOX_PAYMENT_WEBHOOK_SECRET ?? "sandbox_webhook_signing_secret_change_me";
    const payload = { eventId: `evt_upi_${id}`, orderId, status: "SUCCEEDED" };
    const sig = signWebhookPayload(JSON.stringify(payload), secret);
    const provisionResult = this.handleSandboxWebhook(payload, sig);
    recordAudit(claims.sub, "UPI_PAYMENT_APPROVED", "UpiSubmission", id, { orderId, utr: sub.utrNumber });
    return { duplicate: false, submission: sub, provisionResult };
  }

  @Post("admin/upi-submissions/:id/reject")
  @HttpCode(200)
  rejectUpiSubmission(
    @Param("id") id: string,
    @Body() body: { reason?: string },
    @Headers("authorization") authHeader?: string,
  ) {
    const claims = this.requireAdmin(authHeader);
    const sub = upiSubmissions.get(id);
    if (!sub) throw new HttpException({ message: "UPI submission not found." }, HttpStatus.NOT_FOUND);
    sub.status = "REJECTED";
    sub.rejectionReason = body.reason ?? "Could not reconcile UTR against bank records";
    sub.reviewedBy = claims.email;
    sub.reviewedAt = new Date().toISOString();
    const order = orders.get(String(sub.orderId));
    if (order) order.status = "FAILED";
    recordAudit(claims.sub, "UPI_PAYMENT_REJECTED", "UpiSubmission", id, { reason: sub.rejectionReason });
    return { submission: sub };
  }
}

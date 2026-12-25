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
  Query,
} from "@nestjs/common";
import { Decimal } from "decimal.js";
import { randomUUID } from "node:crypto";
import { encryptCredential, verifyWebhookSignature } from "./security";

// Note: Keeping local tier catalog aligned with @dhanfunded/types for CommonJS interop.
interface Tier {
  id: string;
  sku: string;
  name: string;
  accountSizeUsd: number;
  feeUsd: number;
  dailyDrawdownUsd: number;
  maxDrawdownUsd: number;
  maxFloatingLossUsd: number;
  popular?: boolean;
}

const TIERS: Tier[] = [
  { id: "tier-1500", sku: "DHAN-INST-1500", name: "Dhan Instant $1,500", accountSizeUsd: 1500, feeUsd: 19, dailyDrawdownUsd: 45, maxDrawdownUsd: 60, maxFloatingLossUsd: 15 },
  { id: "tier-5000", sku: "DHAN-INST-5000", name: "Dhan Instant $5,000", accountSizeUsd: 5000, feeUsd: 49, dailyDrawdownUsd: 150, maxDrawdownUsd: 200, maxFloatingLossUsd: 50 },
  { id: "tier-10000", sku: "DHAN-INST-10000", name: "Dhan Instant $10,000", accountSizeUsd: 10000, feeUsd: 89, dailyDrawdownUsd: 300, maxDrawdownUsd: 400, maxFloatingLossUsd: 100, popular: true },
  { id: "tier-25000", sku: "DHAN-INST-25000", name: "Dhan Instant $25,000", accountSizeUsd: 25000, feeUsd: 199, dailyDrawdownUsd: 750, maxDrawdownUsd: 1000, maxFloatingLossUsd: 250 },
  { id: "tier-50000", sku: "DHAN-INST-50000", name: "Dhan Instant $50,000", accountSizeUsd: 50000, feeUsd: 349, dailyDrawdownUsd: 1500, maxDrawdownUsd: 2000, maxFloatingLossUsd: 500 },
  { id: "tier-100000", sku: "DHAN-INST-100000", name: "Dhan Instant $100,000", accountSizeUsd: 100000, feeUsd: 599, dailyDrawdownUsd: 3000, maxDrawdownUsd: 4000, maxFloatingLossUsd: 1000 },
];

const COUPONS: Record<string, number> = {
  LAUNCH10: 10,
  TRADER5: 5,
};

const orders = new Map<string, Record<string, unknown>>();
const processedWebhookEvents = new Set<string>();
const accounts = new Map<string, Record<string, unknown>>();
const payouts = new Map<string, Record<string, unknown>>();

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
      email?: string;
      acceptRules?: boolean;
    },
  ) {
    if (!body.acceptRules) {
      throw new HttpException(
        { message: "Trading rules must be accepted before creating an order." },
        HttpStatus.BAD_REQUEST,
      );
    }
    const tier = TIERS.find((t) => t.id === body.tierId);
    if (!tier) {
      throw new HttpException({ message: "Selected account tier not found." }, HttpStatus.NOT_FOUND);
    }

    const subtotal = new Decimal(tier.feeUsd);
    const code = body.couponCode?.trim().toUpperCase();
    const discountPct = code && COUPONS[code] ? COUPONS[code] : 0;
    const discount = subtotal.mul(discountPct).div(100);
    const total = subtotal.sub(discount);

    const id = `ord_${randomUUID().slice(0, 8)}`;
    const order = {
      id,
      orderNumber: `DF-${Date.now().toString().slice(-6)}`,
      tierId: tier.id,
      tierName: tier.name,
      accountSizeUsd: tier.accountSizeUsd,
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
    return order;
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
    if (!order) {
      throw new HttpException({ message: "Order not found." }, HttpStatus.NOT_FOUND);
    }

    if (body.status === "SUCCEEDED") {
      order.status = "CONFIRMED";
      const loginId = `DFSIM-${Math.floor(100000 + Math.random() * 899999)}`;
      const encryptedCreds = encryptCredential(`Sb!${randomUUID().slice(0, 8)}`);
      const account = {
        id: `acc_${randomUUID().slice(0, 8)}`,
        orderId: body.orderId,
        loginId,
        server: "DhanFunded-Sandbox-01",
        platform: order.platform,
        provider: "SANDBOX_SIMULATOR",
        isSimulated: true,
        status: "ACTIVE",
        initialBalanceUsd: String(order.accountSizeUsd),
        currentBalanceUsd: String(order.accountSizeUsd),
        currentEquityUsd: String(order.accountSizeUsd),
        encryptedPasswordStored: Boolean(encryptedCreds.ciphertext),
        provisionedAt: new Date().toISOString(),
      };
      accounts.set(String(account.id), account);
      return { received: true, duplicate: false, orderStatus: "CONFIRMED", account };
    }

    order.status = "FAILED";
    return { received: true, duplicate: false, orderStatus: "FAILED" };
  }

  @Get("accounts")
  listAccounts() {
    return {
      isSimulated: true,
      accounts: Array.from(accounts.values()),
    };
  }

  @Get("orders/:id")
  getOrder(@Param("id") id: string) {
    const order = orders.get(id);
    if (!order) {
      throw new HttpException({ message: "Order not found." }, HttpStatus.NOT_FOUND);
    }
    return order;
  }

  @Get("payouts")
  listPayouts(@Query("status") status?: string) {
    const list = Array.from(payouts.values());
    return {
      isSimulated: true,
      payouts: status ? list.filter((p) => p.status === status) : list,
    };
  }

  @Post("payouts")
  createPayout(
    @Body()
    body: {
      tradingAccountId?: string;
      requestedAmountUsd?: string;
      payoutMethod?: string;
      destinationSummary?: string;
    },
  ) {
    const amount = new Decimal(body.requestedAmountUsd ?? "0");
    if (amount.lessThanOrEqualTo(0)) {
      throw new HttpException({ message: "Invalid payout amount." }, HttpStatus.BAD_REQUEST);
    }
    const traderNet = amount.mul(0.8);
    const firmShare = amount.mul(0.2);
    const payout = {
      id: `pay_${randomUUID().slice(0, 8)}`,
      tradingAccountId: body.tradingAccountId ?? "demo-account",
      status: "REQUESTED",
      requestedAmountUsd: amount.toFixed(2),
      traderNetUsd: traderNet.toFixed(2),
      firmShareUsd: firmShare.toFixed(2),
      payoutMethod: body.payoutMethod ?? "BANK_TRANSFER",
      destinationSummary: body.destinationSummary ?? "Verified Sandbox Destination",
      isSimulated: true,
      requestedAt: new Date().toISOString(),
    };
    payouts.set(payout.id, payout);
    return payout;
  }
}

import { z } from "zod";

// =============================================================================
// Roles & Auth
// =============================================================================
export const UserRoleSchema = z.enum([
  "TRADER",
  "SUPPORT_AGENT",
  "RISK_MANAGER",
  "FINANCE_MANAGER",
  "COMPLIANCE_OFFICER",
  "SUPER_ADMIN",
]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const KycStatusSchema = z.enum([
  "NOT_SUBMITTED",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "RESUBMISSION_REQUIRED",
]);
export type KycStatus = z.infer<typeof KycStatusSchema>;

// =============================================================================
// Account & Order Statuses
// =============================================================================
export const AccountStatusSchema = z.enum([
  "PENDING_PAYMENT",
  "PAYMENT_CONFIRMED",
  "PROVISIONING",
  "ACTIVE",
  "UNDER_REVIEW",
  "BREACHED",
  "SUSPENDED",
  "CLOSED",
]);
export type AccountStatus = z.infer<typeof AccountStatusSchema>;

export const OrderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "FAILED",
  "REFUNDED",
  "CANCELLED",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const PayoutStatusSchema = z.enum([
  "REQUESTED",
  "UNDER_REVIEW",
  "KYC_REQUIRED",
  "APPROVED",
  "PROCESSING",
  "PAID",
  "REJECTED",
  "CANCELLED",
]);
export type PayoutStatus = z.infer<typeof PayoutStatusSchema>;

export const TradingPlatformSchema = z.enum(["MT5"]);
export type TradingPlatform = z.infer<typeof TradingPlatformSchema>;

export const PaymentMethodSchema = z.enum([
  "CARD",
  "UPI",
  "NET_BANKING",
  "INTERNATIONAL",
  "CRYPTO",
]);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

// =============================================================================
// Dhan Instant Product Configuration
// =============================================================================
export interface TradingRuleConfig {
  version: string;
  evaluationPhases: number;
  profitTargetPercent: string | null;
  dailyDrawdownPercent: string;
  maxDrawdownPercent: string;
  maxFloatingLossPercent: string;
  profitSplitTraderPercent: string;
  profitSplitFirmPercent: string;
  minPayoutPercent: string;
  maxPayoutPercent: string;
  payoutFrequency: "DAILY_ELIGIBILITY";
  minTradingDays: number;
  consistencyRule: boolean;
  tradingPeriod: "UNLIMITED";
  resetTimezone: string;
  forexLeverage: string;
  metalsLeverage: string;
  indicesLeverage: string;
  weekendHoldingAllowed: boolean;
  newsTradingAllowed: boolean;
  expertAdvisorsAllowed: boolean;
  copyTradingAllowed: boolean;
}

export interface InstantAccountTier {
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
  available: boolean;
  rules: TradingRuleConfig;
}

export const DEFAULT_TRADING_RULES: TradingRuleConfig = {
  version: "dhan-instant-v1.0",
  evaluationPhases: 0,
  profitTargetPercent: null,
  dailyDrawdownPercent: "3",
  maxDrawdownPercent: "4",
  maxFloatingLossPercent: "1",
  profitSplitTraderPercent: "80",
  profitSplitFirmPercent: "20",
  minPayoutPercent: "1",
  maxPayoutPercent: "3",
  payoutFrequency: "DAILY_ELIGIBILITY",
  minTradingDays: 0,
  consistencyRule: false,
  tradingPeriod: "UNLIMITED",
  resetTimezone: "UTC",
  forexLeverage: "1:50",
  metalsLeverage: "1:20",
  indicesLeverage: "1:20",
  weekendHoldingAllowed: true,
  newsTradingAllowed: true,
  expertAdvisorsAllowed: true,
  copyTradingAllowed: false,
};

export const DHAN_INSTANT_TIERS: InstantAccountTier[] = [
  {
    id: "tier-1500",
    sku: "DHAN-INST-1500",
    name: "Dhan Instant $1,500",
    accountSizeUsd: 1500,
    feeUsd: 19,
    dailyDrawdownUsd: 45,
    maxDrawdownUsd: 60,
    maxFloatingLossUsd: 15,
    minPayoutUsd: 15,
    maxPayoutUsd: 45,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-2500",
    sku: "DHAN-INST-2500",
    name: "Dhan Instant $2,500 (Launch Offer)",
    accountSizeUsd: 2500,
    feeUsd: 1,
    dailyDrawdownUsd: 75,
    maxDrawdownUsd: 100,
    maxFloatingLossUsd: 25,
    minPayoutUsd: 25,
    maxPayoutUsd: 75,
    isLaunchOffer: true,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-5000",
    sku: "DHAN-INST-5000",
    name: "Dhan Instant $5,000",
    accountSizeUsd: 5000,
    feeUsd: 49,
    dailyDrawdownUsd: 150,
    maxDrawdownUsd: 200,
    maxFloatingLossUsd: 50,
    minPayoutUsd: 50,
    maxPayoutUsd: 150,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-10000",
    sku: "DHAN-INST-10000",
    name: "Dhan Instant $10,000",
    accountSizeUsd: 10000,
    feeUsd: 89,
    dailyDrawdownUsd: 300,
    maxDrawdownUsd: 400,
    maxFloatingLossUsd: 100,
    minPayoutUsd: 100,
    maxPayoutUsd: 300,
    popular: true,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-25000",
    sku: "DHAN-INST-25000",
    name: "Dhan Instant $25,000",
    accountSizeUsd: 25000,
    feeUsd: 199,
    dailyDrawdownUsd: 750,
    maxDrawdownUsd: 1000,
    maxFloatingLossUsd: 250,
    minPayoutUsd: 250,
    maxPayoutUsd: 750,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-50000",
    sku: "DHAN-INST-50000",
    name: "Dhan Instant $50,000",
    accountSizeUsd: 50000,
    feeUsd: 349,
    dailyDrawdownUsd: 1500,
    maxDrawdownUsd: 2000,
    maxFloatingLossUsd: 500,
    minPayoutUsd: 500,
    maxPayoutUsd: 1500,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
  {
    id: "tier-100000",
    sku: "DHAN-INST-100000",
    name: "Dhan Instant $100,000",
    accountSizeUsd: 100000,
    feeUsd: 599,
    dailyDrawdownUsd: 3000,
    maxDrawdownUsd: 4000,
    maxFloatingLossUsd: 1000,
    minPayoutUsd: 1000,
    maxPayoutUsd: 3000,
    available: true,
    rules: DEFAULT_TRADING_RULES,
  },
];

// =============================================================================
// Auth & Checkout Validation Schemas
// =============================================================================
export const RegisterInputSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(255),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  countryCode: z.string().length(2).toUpperCase().default("IN"),
  acceptTerms: z.literal(true),
  referralCode: z.string().max(40).optional(),
});

export const LoginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  totpCode: z.string().length(6).optional(),
});

export const CreateOrderInputSchema = z.object({
  tierId: z.string().min(1),
  platform: TradingPlatformSchema.default("MT5"),
  paymentMethod: PaymentMethodSchema.default("CARD"),
  couponCode: z.string().max(40).optional(),
  acceptRules: z.literal(true),
});

export const PayoutRequestInputSchema = z.object({
  tradingAccountId: z.string().min(1),
  requestedAmountUsd: z.string().regex(/^\d+(\.\d{1,2})?$/),
  payoutMethod: z.enum(["BANK_TRANSFER", "UPI", "INTERNATIONAL", "CRYPTO"]),
  destinationSummary: z.string().min(4).max(200),
});

export const SupportTicketInputSchema = z.object({
  subject: z.string().min(5).max(160),
  category: z.enum([
    "ACCOUNT",
    "PAYMENTS",
    "PAYOUTS",
    "TRADING_RULES",
    "TECHNICAL",
    "KYC",
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  message: z.string().min(10).max(4000),
});

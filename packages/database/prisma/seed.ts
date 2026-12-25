import { PrismaClient, RoleName } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding DhanFunded SANDBOX database...");

  // 1. Roles
  const roleNames: RoleName[] = [
    RoleName.TRADER,
    RoleName.SUPPORT_AGENT,
    RoleName.RISK_MANAGER,
    RoleName.FINANCE_MANAGER,
    RoleName.COMPLIANCE_OFFICER,
    RoleName.SUPER_ADMIN,
  ];
  for (const name of roleNames) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `DhanFunded ${name} role` },
    });
  }

  // 2. Dhan Instant Product Tiers
  const tiers = [
    { sku: "DHAN-INST-1500", name: "Dhan Instant $1,500", size: "1500", fee: "19", popular: false, sortOrder: 1 },
    { sku: "DHAN-INST-2500", name: "Dhan Instant $2,500 (Launch Offer)", size: "2500", fee: "1", popular: true, sortOrder: 2 },
    { sku: "DHAN-INST-5000", name: "Dhan Instant $5,000", size: "5000", fee: "49", popular: false, sortOrder: 3 },
    { sku: "DHAN-INST-10000", name: "Dhan Instant $10,000", size: "10000", fee: "89", popular: true, sortOrder: 4 },
    { sku: "DHAN-INST-25000", name: "Dhan Instant $25,000", size: "25000", fee: "199", popular: false, sortOrder: 5 },
    { sku: "DHAN-INST-50000", name: "Dhan Instant $50,000", size: "50000", fee: "349", popular: false, sortOrder: 6 },
    { sku: "DHAN-INST-100000", name: "Dhan Instant $100,000", size: "100000", fee: "599", popular: false, sortOrder: 7 },
  ];

  for (const tier of tiers) {
    const product = await prisma.product.upsert({
      where: { sku: tier.sku },
      update: { name: tier.name, isPopular: tier.popular, sortOrder: tier.sortOrder },
      create: {
        sku: tier.sku,
        name: tier.name,
        description: "Instant simulated funding with zero evaluation phases and no profit target.",
        isPopular: tier.popular,
        sortOrder: tier.sortOrder,
      },
    });

    await prisma.tradingRuleVersion.upsert({
      where: { productId_versionTag: { productId: product.id, versionTag: "v1.0" } },
      update: {},
      create: {
        productId: product.id,
        versionTag: "v1.0",
        evaluationPhases: 0,
        profitTargetPercent: null,
        dailyDrawdownPercent: "3.00",
        maxDrawdownPercent: "4.00",
        maxFloatingLossPercent: "1.00",
        profitSplitTraderPercent: "80.00",
        minPayoutPercent: "1.00",
        maxPayoutPercent: "3.00",
        resetTimezone: "UTC",
        forexLeverage: "1:50",
        metalsLeverage: "1:20",
        indicesLeverage: "1:20",
        weekendHoldingAllowed: true,
        newsTradingAllowed: true,
        expertAdvisorsAllowed: true,
        copyTradingAllowed: false,
      },
    });

    const existingPrice = await prisma.productPrice.findFirst({
      where: { productId: product.id, isActive: true },
    });
    if (!existingPrice) {
      await prisma.productPrice.create({
        data: {
          productId: product.id,
          accountSizeUsd: tier.size,
          feeUsd: tier.fee,
          currency: "USD",
          isActive: true,
        },
      });
    }
  }

  // 3. Double-Entry Ledger Accounts
  const ledgerAccounts = [
    { code: "CASH_SANDBOX", name: "Sandbox Clearing Cash", category: "ASSET" },
    { code: "REV_ACCOUNT_FEES", name: "Dhan Instant Purchase Revenue", category: "REVENUE" },
    { code: "LIAB_TRADER_PAYOUTS", name: "Pending Trader Payout Liability", category: "LIABILITY" },
    { code: "EXP_TRADER_PAYOUTS", name: "Trader Profit Share Expense", category: "EXPENSE" },
    { code: "EXP_AFFILIATE_COMM", name: "Affiliate Commission Expense", category: "EXPENSE" },
  ];
  for (const acc of ledgerAccounts) {
    await prisma.ledgerAccount.upsert({
      where: { code: acc.code },
      update: {},
      create: acc,
    });
  }

  // 4. Sample Promo Coupon
  await prisma.coupon.upsert({
    where: { code: "LAUNCH10" },
    update: {},
    create: {
      code: "LAUNCH10",
      discountPercent: "10.00",
      maxRedemptions: 500,
      isActive: true,
    },
  });

  // 5. System Configuration (Sandbox flags)
  await prisma.systemConfiguration.upsert({
    where: { key: "PLATFORM_MODE" },
    update: {},
    create: {
      key: "PLATFORM_MODE",
      valueJson: {
        mode: "sandbox",
        livePaymentsEnabled: false,
        liveMt5ProvisioningEnabled: false,
        livePayoutsEnabled: false,
      },
    },
  });

  console.log("Sandbox seed completed.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

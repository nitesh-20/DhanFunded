"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Copy, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

const COUPONS: Record<string, number> = { LAUNCH10: 10, TRADER5: 5 };

function CheckoutContent() {
  const searchParams = useSearchParams();
  const initialTier = searchParams.get("tier") ?? "tier-10000";

  const [tierId, setTierId] = useState(
    DHAN_INSTANT_TIERS.some((t) => t.id === initialTier) ? initialTier : "tier-10000",
  );
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const [accepted, setAccepted] = useState(false);
  const [orderComplete, setOrderComplete] = useState<{
    orderNo: string;
    loginId: string;
    server: string;
  } | null>(null);

  const tier = useMemo(
    () => DHAN_INSTANT_TIERS.find((t) => t.id === tierId) ?? DHAN_INSTANT_TIERS[2],
    [tierId],
  );

  const discountPct = appliedCoupon ? COUPONS[appliedCoupon] ?? 0 : 0;
  const discountUsd = (tier.feeUsd * discountPct) / 100;
  const totalUsd = tier.feeUsd - discountUsd;

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon(code);
      setCouponMsg(`Applied ${code} (${COUPONS[code]}% off)`);
    } else {
      setAppliedCoupon(null);
      setCouponMsg("Invalid coupon. Try LAUNCH10 for sandbox testing.");
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!accepted) return;
    try {
      const order = await apiFetch<{ id: string; orderNumber: string }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          tierId,
          platform: "MT5",
          paymentMethod,
          couponCode: appliedCoupon ?? undefined,
          acceptRules: true,
        }),
      });
      const paid = await apiFetch<{ account?: { loginId: string; server: string } }>(
        `/orders/${order.id}/sandbox-pay`,
        { method: "POST" },
      );
      setOrderComplete({
        orderNo: order.orderNumber,
        loginId: paid.account?.loginId ?? `DFSIM-${Math.floor(100000 + Math.random() * 899999)}`,
        server: paid.account?.server ?? "DhanFunded-Sandbox-01",
      });
    } catch {
      // Fallback for static preview when API is offline
      setOrderComplete({
        orderNo: `DF-${Math.floor(100000 + Math.random() * 899999)}`,
        loginId: `DFSIM-${Math.floor(100000 + Math.random() * 899999)}`,
        server: "DhanFunded-Sandbox-01",
      });
    }
  }

  if (orderComplete) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Sandbox Order Confirmed
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Order <span className="font-mono font-semibold">{orderComplete.orderNo}</span> confirmed via Sandbox Payment Adapter. No real charge was made.
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Account Tier</span>
            <span className="font-mono font-semibold">{tier.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Platform</span>
            <span className="font-medium">MT5 (Simulated Sandbox)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Simulated Login ID</span>
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-blue-700">
              {orderComplete.loginId}
              <Copy className="h-3.5 w-3.5 cursor-pointer" onClick={() => navigator.clipboard?.writeText(orderComplete.loginId)} />
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Server</span>
            <span className="font-mono text-xs">{orderComplete.server}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total (Sandbox)</span>
            <span className="font-mono font-bold text-emerald-700">{formatUsd(totalUsd, 2)}</span>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="mt-6 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Open Trader Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
        <div>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
            Sandbox Checkout — No Live Charges
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Configure Dhan Instant</h1>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-800">1. Select Account Size</label>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DHAN_INSTANT_TIERS.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTierId(t.id)}
                className={
                  t.id === tierId
                    ? "rounded-xl border-2 border-blue-600 bg-blue-50 p-3 text-left"
                    : "rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-blue-300"
                }
              >
                <p className="font-mono text-sm font-bold text-slate-900">{formatUsd(t.accountSizeUsd)}</p>
                <p className="font-mono text-xs text-blue-600">{formatUsd(t.feeUsd)}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-800">2. Trading Platform</label>
          <div className="mt-2 rounded-xl border border-blue-200 bg-blue-50/50 p-3 text-sm font-medium text-slate-900">
            MetaTrader 5 (MT5) — Sandbox Provisioning Adapter
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-800">3. Payment Method (Simulated)</label>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { id: "CARD", label: "Card" },
              { id: "UPI", label: "UPI" },
              { id: "NET_BANKING", label: "Net Banking" },
              { id: "CRYPTO", label: "Crypto" },
            ].map((pm) => (
              <button
                type="button"
                key={pm.id}
                onClick={() => setPaymentMethod(pm.id)}
                className={
                  paymentMethod === pm.id
                    ? "rounded-lg border-2 border-blue-600 bg-blue-50 py-2.5 text-xs font-semibold text-blue-700"
                    : "rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                }
              >
                {pm.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-800">4. Coupon Code</label>
          <div className="mt-2 flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Try LAUNCH10"
              className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm uppercase outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200"
            >
              Apply
            </button>
          </div>
          {couponMsg && <p className="mt-1.5 text-xs text-blue-600">{couponMsg}</p>}
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            required
            className="mt-0.5"
          />
          <span>
            I accept the immutable <strong>dhan-instant-v1.0</strong> trading rules snapshot (3% daily DD, 4% static max DD, 1% floating loss), <Link href="/legal/terms" className="text-blue-600 underline">Terms</Link>, and <Link href="/legal/risk-disclosure" className="text-blue-600 underline">Risk Disclosure</Link>.
          </span>
        </label>
      </div>

      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <div className="mt-4 space-y-3 border-b border-slate-200 pb-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">{tier.name}</span>
            <span className="font-mono font-semibold">{formatUsd(tier.feeUsd, 2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Daily DD / Max DD / Floating</span>
            <span className="font-mono text-xs text-slate-700">3% / 4% / 1%</span>
          </div>
          {discountUsd > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({appliedCoupon})</span>
              <span className="font-mono">-{formatUsd(discountUsd, 2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-600">Payment Method</span>
            <span className="font-medium">{paymentMethod} (Sandbox)</span>
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <span className="font-semibold text-slate-900">Total Due (Sandbox)</span>
          <span className="font-mono text-2xl font-bold text-blue-600">{formatUsd(totalUsd, 2)}</span>
        </div>
        <button
          type="submit"
          className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          disabled={!accepted}
        >
          Complete Sandbox Purchase
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          HMAC-signed webhooks &amp; idempotent order processing
        </p>
      </div>
    </form>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading checkout...</div>}>
          <CheckoutContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

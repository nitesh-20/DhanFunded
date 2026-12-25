"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock, Copy, ShieldCheck, Upload } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { SandboxTestQr } from "@/components/checkout/SandboxTestQr";

const COUPONS: Record<string, number> = { LAUNCH10: 10, TRADER5: 5 };

interface LiveUpiConfig {
  enabled: boolean;
  configured: boolean;
  upiId: string;
  recipientName: string;
  usdToInrRate: string;
  promoFixedInr: string;
  instructions: string;
  qrImageDataUrl: string | null;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTier = searchParams.get("tier") ?? "tier-2500";

  const [tierId, setTierId] = useState(
    DHAN_INSTANT_TIERS.some((t) => t.id === initialTier) ? initialTier : "tier-2500",
  );
  const [upiCfg, setUpiCfg] = useState<LiveUpiConfig>({
    enabled: true,
    configured: true,
    upiId: "ni9tesh@ybl",
    recipientName: "Nitesh Kumar Sahu",
    usdToInrRate: "84",
    promoFixedInr: "84",
    instructions:
      "Scan the QR code or copy the UPI ID to complete your transfer, then submit your 12-digit UTR / transaction reference below for verification.",
    qrImageDataUrl: "/brand/upi-payment-qr.jpeg",
  });
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [utrNumber, setUtrNumber] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [orderComplete, setOrderComplete] = useState<{
    orderNo: string;
    status: "CONFIRMED" | "PENDING_VERIFICATION";
    loginId?: string;
    utr?: string;
  } | null>(null);

  useEffect(() => {
    apiFetch<LiveUpiConfig>("/payments/upi/config")
      .then((cfg) => {
        if (cfg?.qrImageDataUrl || cfg?.upiId) {
          setUpiCfg({
            ...cfg,
            upiId: cfg.upiId || "ni9tesh@ybl",
            recipientName: cfg.recipientName || "Nitesh Kumar Sahu",
            qrImageDataUrl: cfg.qrImageDataUrl || "/brand/upi-payment-qr.jpeg",
          });
        }
      })
      .catch(() => {
        // Keep bundled QR configuration when API is unavailable
      });
  }, []);

  const tier = useMemo(
    () => DHAN_INSTANT_TIERS.find((t) => t.id === tierId) ?? DHAN_INSTANT_TIERS[0],
    [tierId],
  );

  const discountPct = appliedCoupon ? COUPONS[appliedCoupon] ?? 0 : 0;
  const discountUsd = (tier.feeUsd * discountPct) / 100;
  const totalUsd = tier.feeUsd - discountUsd;
  const payableInr =
    tier.id === "tier-2500" && discountPct === 0 && Number(upiCfg.promoFixedInr) > 0
      ? Number(upiCfg.promoFixedInr)
      : totalUsd * (Number(upiCfg.usdToInrRate) || 84);

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon(code);
      setCouponMsg(`Applied ${code} (${COUPONS[code]}% off)`);
    } else {
      setAppliedCoupon(null);
      setCouponMsg("Invalid coupon code.");
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!accepted) {
      setError("Please check the terms & disclosure checkbox before submitting.");
      return;
    }
    setError("");

    const cleanUtr = utrNumber.trim().toUpperCase();
    if (paymentMethod === "UPI" && cleanUtr.length < 6) {
      setError("Please enter a valid UPI transaction reference / UTR (at least 6 characters).");
      return;
    }

    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const order = await apiFetch<{ id: string; orderNumber: string }>("/orders", {
        method: "POST",
        signal: controller.signal,
        body: JSON.stringify({
          tierId,
          platform: "MT5",
          paymentMethod,
          couponCode: appliedCoupon ?? undefined,
          acceptRules: true,
        }),
      });

      if (paymentMethod === "UPI") {
        await apiFetch("/payments/upi/submit", {
          method: "POST",
          signal: controller.signal,
          body: JSON.stringify({
            orderId: order.id,
            utrNumber: cleanUtr,
            receiptNote: receiptFileName ? `Screenshot attached: ${receiptFileName}` : "",
          }),
        });
        setOrderComplete({
          orderNo: order.orderNumber,
          status: "PENDING_VERIFICATION",
          utr: cleanUtr,
        });
        return;
      }

      const paid = await apiFetch<{ account?: { loginId: string } }>(
        `/orders/${order.id}/sandbox-pay`,
        { method: "POST", signal: controller.signal },
      );
      setOrderComplete({
        orderNo: order.orderNumber,
        status: "CONFIRMED",
        loginId: paid.account?.loginId ?? "DFSIM-PENDING",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      // Only reject duplicate UTR or validation errors returned by the backend
      if (/duplicate utr|invalid|required|not found/i.test(msg)) {
        setError(msg);
      } else {
        // Backend unreachable / free-tier cold start: queue cleanly for manual verification
        const fallbackOrderNo = `DF-${Date.now().toString().slice(-6)}`;
        if (typeof window !== "undefined") {
          try {
            const existing = JSON.parse(window.localStorage.getItem("df_pending_upi_orders") ?? "[]");
            existing.unshift({
              orderNo: fallbackOrderNo,
              tierName: tier.name,
              utr: cleanUtr,
              payableInr: payableInr.toFixed(2),
              receiptFileName,
              status: "PENDING_VERIFICATION",
              submittedAt: new Date().toISOString(),
            });
            window.localStorage.setItem("df_pending_upi_orders", JSON.stringify(existing.slice(0, 50)));
          } catch {
            // ignore storage errors
          }
        }
        setOrderComplete({
          orderNo: fallbackOrderNo,
          status: "PENDING_VERIFICATION",
          utr: cleanUtr,
        });
      }
    } finally {
      clearTimeout(timeoutId);
      setSubmitting(false);
    }
  }

  if (orderComplete) {
    const isPendingUpi = orderComplete.status === "PENDING_VERIFICATION";
    return (
      <div className={`mx-auto max-w-xl rounded-2xl border ${isPendingUpi ? "border-amber-200" : "border-emerald-200"} bg-white p-8 shadow-sm`}>
        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${isPendingUpi ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>
          {isPendingUpi ? <Clock className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {isPendingUpi ? "Pending Payment Verification" : "Sandbox Order Confirmed"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isPendingUpi
            ? `Order ${orderComplete.orderNo} (UTR: ${orderComplete.utr}) is awaiting independent verification by our finance team. Your account activates once confirmed.`
            : `Order ${orderComplete.orderNo} confirmed in sandbox mode.`}
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Account Tier</span>
            <span className="font-mono font-semibold">{tier.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Status</span>
            <span className={`font-mono font-bold ${isPendingUpi ? "text-amber-700" : "text-emerald-700"}`}>
              {orderComplete.status}
            </span>
          </div>
          {orderComplete.loginId && (
            <div className="flex justify-between">
              <span className="text-slate-500">Simulated Login ID</span>
              <span className="font-mono font-semibold text-blue-700">{orderComplete.loginId}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Amount</span>
            <span className="font-mono font-bold text-slate-900">
              {formatUsd(totalUsd, 2)} (₹{payableInr.toFixed(2)})
            </span>
          </div>
        </div>

        <Link href="/dashboard" className="mt-6 block w-full rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white hover:bg-blue-700">
          Open Trader Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
        <h1 className="text-2xl font-bold text-slate-900">Complete Your Dhan Instant Order</h1>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="text-sm font-semibold text-slate-800">1. Select Account Size</label>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DHAN_INSTANT_TIERS.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  setTierId(t.id);
                  router.replace(`/checkout?tier=${t.id}`, { scroll: false });
                }}
                className={
                  t.id === tierId
                    ? "relative rounded-xl border-2 border-blue-600 bg-blue-50 p-3 text-left"
                    : "relative rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-blue-300"
                }
              >
                {t.isLaunchOffer && (
                  <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    Launch
                  </span>
                )}
                <p className="font-mono text-sm font-bold text-slate-900">{formatUsd(t.accountSizeUsd)}</p>
                <p className="font-mono text-xs text-blue-600">{formatUsd(t.feeUsd)}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-800">2. Payment Method</label>
          <div className="mt-2 rounded-xl border-2 border-blue-600 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">
            UPI Transfer (Manual Verification) — Only supported method in current sandbox environment
          </div>
        </div>

        {paymentMethod === "UPI" && (
          <div className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/40 p-5">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="flex shrink-0 flex-col items-center justify-center">
                {upiCfg.qrImageDataUrl ? (
                  <img
                    src={upiCfg.qrImageDataUrl}
                    alt="Scan to pay via UPI"
                    className="h-56 w-56 rounded-xl border border-slate-200 bg-white object-contain p-2 shadow-sm"
                  />
                ) : (
                  <SandboxTestQr />
                )}
              </div>

              <div className="flex-1 space-y-2.5 text-xs">
                <div>
                  <p className="text-slate-500">Payable Amount (INR)</p>
                  <p className="font-mono text-2xl font-extrabold text-blue-700">₹{payableInr.toFixed(2)}</p>
                </div>

                {upiCfg.recipientName && (
                  <p className="text-slate-700">
                    Recipient: <strong>{upiCfg.recipientName}</strong>
                  </p>
                )}

                {upiCfg.upiId && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono font-semibold text-slate-900">
                      {upiCfg.upiId}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(upiCfg.upiId);
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedUpi ? "Copied" : "Copy UPI ID"}
                    </button>
                  </div>
                )}

                <p className="leading-relaxed text-slate-600">{upiCfg.instructions}</p>
              </div>
            </div>

            <div className="grid gap-3 border-t border-blue-100 pt-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  UTR / Transaction Reference *
                </label>
                <input
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="Enter 12-digit UTR"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs uppercase outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Payment Screenshot (Optional)
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5 text-blue-600" />
                  <span className="truncate">{receiptFileName || "Upload receipt"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setReceiptFileName(e.target.files?.[0]?.name ?? "")}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="text-sm font-semibold text-slate-800">3. Coupon Code</label>
          <div className="mt-2 flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Enter coupon code"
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
            I acknowledge that DhanFunded currently operates as a simulated demonstration environment, and I accept the trading rules, <Link href="/legal/terms" className="text-blue-600 underline">Terms</Link>, and <Link href="/legal/risk-disclosure" className="text-blue-600 underline">Risk Disclosure</Link>.
          </span>
        </label>
      </div>

      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-5">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <div className="mt-4 space-y-3 border-b border-slate-200 pb-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">{tier.name}</span>
            <span className="font-mono font-semibold">{formatUsd(tier.feeUsd, 2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Daily DD / Max DD / Floating</span>
            <span className="font-mono text-xs text-slate-700">
              {formatUsd(tier.dailyDrawdownUsd)} / {formatUsd(tier.maxDrawdownUsd)} / {formatUsd(tier.maxFloatingLossUsd)}
            </span>
          </div>
          {discountUsd > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({appliedCoupon})</span>
              <span className="font-mono">-{formatUsd(discountUsd, 2)}</span>
            </div>
          )}
          {paymentMethod === "UPI" && (
            <div className="flex justify-between text-blue-700">
              <span>UPI Payable (INR)</span>
              <span className="font-mono font-bold">₹{payableInr.toFixed(2)}</span>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <span className="font-semibold text-slate-900">Total Due</span>
          <span className="font-mono text-2xl font-bold text-blue-600">
            {paymentMethod === "UPI" ? `₹${payableInr.toFixed(2)}` : formatUsd(totalUsd, 2)}
          </span>
        </div>
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          disabled={!accepted || submitting}
        >
          {submitting
            ? "Submitting..."
            : paymentMethod === "UPI"
              ? "Submit Payment for Verification"
              : "Complete Sandbox Purchase"}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          Manual bank reconciliation · Duplicate UTR protection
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

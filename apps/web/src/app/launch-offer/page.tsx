"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LaunchOfferBanner } from "@/components/home/LaunchOfferBanner";

const SPECS = [
  { rule: "Account Size", value: "$2,500" },
  { rule: "Purchase Fee", value: "$1 / ₹84" },
  { rule: "Evaluation", value: "None" },
  { rule: "Profit Target", value: "None" },
  { rule: "Daily Drawdown", value: "3% — $75" },
  { rule: "Maximum Drawdown", value: "4% — $100" },
  { rule: "Maximum Floating Loss", value: "1% — $25" },
  { rule: "Profit Split", value: "80% Trader / 20% Firm" },
  { rule: "Minimum Payout Threshold", value: "1% — $25 (Gross Profit)" },
  { rule: "Maximum Payout Per Request", value: "3% — $75 (Gross Profit)" },
  { rule: "Payout Eligibility", value: "Daily (subject to verification)" },
  { rule: "Minimum Trading Days", value: "None" },
  { rule: "Consistency Rule", value: "None" },
];

export default function LaunchOfferPage() {
  const [hypotheticalLoss, setHypotheticalLoss] = useState(20);

  const dailyPct = Math.min(100, Math.round((hypotheticalLoss / 75) * 100));
  const maxPct = Math.min(100, Math.round((hypotheticalLoss / 100) * 100));
  const floatPct = Math.min(100, Math.round((hypotheticalLoss / 25) * 100));

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 sm:pb-0">
      <LaunchOfferBanner />
      <Navbar dark />

      {/* Hero + Above-the-Fold Account Specifications */}
      <section className="relative overflow-hidden bg-[#0B1220] py-14 text-white lg:py-20">
        <div className="bg-hero-grid absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 left-1/3 h-[460px] w-[720px] -translate-x-1/2 rounded-full bg-blue-600/30 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              DhanFunded $1 Launch Offer · Sandbox Mode
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              $2,500 Instant Account.{" "}
              <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                Just $1.
              </span>
            </h1>
            <p className="mt-3 text-lg font-semibold text-sky-200">
              Skip the Evaluation. Start Your Trading Journey.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Get a $2,500 simulated instant funding account for a one-time promotional fee of <strong>$1 (₹84 promotional INR price)</strong>. Zero evaluation phases, zero profit targets, and an 80% trader profit split subject to applicable terms and verification.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5 text-xs">
              {["$2,500 Account", "$1 / ₹84 One-Time", "No Evaluation", "No Profit Target", "Daily Eligibility"].map((chip) => (
                <span key={chip} className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-200">
                  <Check className="h-3.5 w-3.5 text-sky-400" />
                  {chip}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/checkout?tier=tier-2500"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
              >
                Get My $1 Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/rules"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore Trading Rules
              </Link>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-amber-300/90">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              Simulated account in sandbox mode. No fake scarcity, no fabricated original prices.
            </p>
          </motion.div>

          {/* Above-the-Fold Specifications Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="rounded-2xl border border-white/15 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl lg:col-span-6"
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  Dhan Instant · Version v1.0
                </p>
                <h2 className="text-lg font-bold text-white">Complete Trading Specifications</h2>
              </div>
              <span className="rounded-full bg-blue-600 px-3 py-1 font-mono text-xs font-bold text-white">
                $1 / ₹84
              </span>
            </div>

            <div className="divide-y divide-white/10 text-xs sm:text-sm">
              {SPECS.map((row) => (
                <div key={row.rule} className="flex items-center justify-between py-2">
                  <span className="text-slate-300">{row.rule}</span>
                  <span className="font-mono font-semibold text-white">{row.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Risk Visualizations */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Interactive Risk Allowance Visualizer
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Drag the hypothetical loss slider below to see how our deterministic server-side rules react on a <strong>$2,500</strong> account.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="loss-slider" className="text-sm font-semibold text-slate-900">
              Hypothetical Open / Realized Loss
            </label>
            <span className="font-mono text-2xl font-extrabold text-blue-600">
              -${hypotheticalLoss.toFixed(2)}
            </span>
          </div>
          <input
            id="loss-slider"
            type="range"
            min={0}
            max={120}
            value={hypotheticalLoss}
            onChange={(e) => setHypotheticalLoss(Number(e.target.value))}
            className="mt-4 w-full accent-blue-600"
          />

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              { label: "Max Floating Loss (1%)", limit: 25, pct: floatPct, breach: hypotheticalLoss >= 25 },
              { label: "Daily Drawdown (3%)", limit: 75, pct: dailyPct, breach: hypotheticalLoss >= 75 },
              { label: "Max Static Drawdown (4%)", limit: 100, pct: maxPct, breach: hypotheticalLoss >= 100 },
            ].map((bar) => (
              <div key={bar.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800">{bar.label}</span>
                  <span className={bar.breach ? "text-red-600" : "text-emerald-700"}>
                    {bar.breach ? "BREACHED" : "SAFE"}
                  </span>
                </div>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  ${Math.min(hypotheticalLoss, bar.limit).toFixed(2)} / ${bar.limit}.00
                </p>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${bar.breach ? "bg-red-500" : bar.pct >= 75 ? "bg-amber-500" : "bg-emerald-500"}`}
                    style={{ width: `${Math.max(bar.pct, 3)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
            Payout thresholds (1% min = $25, 3% max = $75) refer to <strong>gross eligible realized profit</strong> per request before applying the 80% trader / 20% firm split. Daily drawdown resets at <strong>00:00 UTC</strong> based on max(balance, equity).
          </p>
        </div>
      </section>

      {/* Mobile Sticky Offer CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:hidden">
        <Link
          href="/checkout?tier=tier-2500"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md"
        >
          Get $2,500 Account — $1 (₹84)
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Footer />
    </div>
  );
}

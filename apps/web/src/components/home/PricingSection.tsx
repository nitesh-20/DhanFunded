"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";

export function PricingSection() {
  const [selectedId, setSelectedId] = useState("tier-10000");
  const selected =
    DHAN_INSTANT_TIERS.find((t) => t.id === selectedId) ?? DHAN_INSTANT_TIERS[2];

  return (
    <section id="pricing" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            One Simple Model · Dhan Instant
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Choose Your Instant Funding Account
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Zero evaluation phases. Zero profit targets. Transparent automated rules stored as an immutable snapshot at purchase.
          </p>
        </div>

        {/* Account Size Selector Tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {DHAN_INSTANT_TIERS.map((tier) => {
            const active = tier.id === selected.id;
            return (
              <button
                key={tier.id}
                onClick={() => setSelectedId(tier.id)}
                className={
                  active
                    ? "rounded-xl bg-blue-600 px-4 py-2.5 font-mono text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition"
                    : "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
                }
              >
                {formatUsd(tier.accountSizeUsd)}
              </button>
            );
          })}
        </div>

        {/* Highlighted Selected Card + Rules Matrix */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border-2 border-blue-600 bg-gradient-to-b from-blue-50/60 to-white p-8 shadow-lg lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Dhan Instant
              </span>
              {selected.popular && (
                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Popular Choice
                </span>
              )}
            </div>
            <h3 className="mt-2 font-mono text-4xl font-bold text-slate-900">
              {formatUsd(selected.accountSizeUsd)}
            </h3>
            <p className="mt-1 text-sm text-slate-600">Simulated Instant Funding Account</p>

            <div className="mt-6 flex items-baseline gap-2 border-y border-slate-200 py-5">
              <span className="font-mono text-4xl font-extrabold text-blue-600">
                {formatUsd(selected.feeUsd)}
              </span>
              <span className="text-sm text-slate-500">one-time sandbox fee*</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {[
                "Zero evaluation phases",
                "No profit target",
                "80% trader / 20% firm profit split",
                "Daily payout eligibility (1% min / 3% max)",
                "Unlimited trading period",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href={`/checkout?tier=${selected.id}`}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Get Funded Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-[11px] text-slate-500">
              *Initial fees are configurable business assumptions managed in the Admin Panel.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 lg:col-span-7">
            <h4 className="text-lg font-bold text-slate-900">
              Exact Risk Limits for {formatUsd(selected.accountSizeUsd)}
            </h4>
            <p className="mt-1 text-sm text-slate-600">
              Evaluated server-side using deterministic decimal arithmetic (UTC reset).
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Daily Drawdown (3%)", value: formatUsd(selected.dailyDrawdownUsd), sub: "From max(balance, equity) at 00:00 UTC" },
                { label: "Maximum Drawdown (4%)", value: formatUsd(selected.maxDrawdownUsd), sub: "Static from initial balance" },
                { label: "Max Floating Loss (1%)", value: formatUsd(selected.maxFloatingLossUsd), sub: "Aggregate across all open positions" },
                { label: "Min / Max Payout", value: `${formatUsd(selected.minPayoutUsd)} – ${formatUsd(selected.maxPayoutUsd)}`, sub: "1% min to 3% max per request" },
                { label: "Forex Leverage", value: "Up to 1:50", sub: "Metals & Indices up to 1:20" },
                { label: "Consistency / Min Days", value: "None", sub: "Weekend & news trading configurable" },
              ].map((row) => (
                <div key={row.label} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">{row.label}</p>
                  <p className="mt-1 font-mono text-xl font-bold text-slate-900">{row.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{row.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

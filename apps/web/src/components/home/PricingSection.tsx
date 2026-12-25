"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";

export function PricingSection() {
  const [selectedId, setSelectedId] = useState("tier-2500");
  const selected =
    DHAN_INSTANT_TIERS.find((t) => t.id === selectedId) ?? DHAN_INSTANT_TIERS[1];
  const isPromo = Boolean(selected.isLaunchOffer);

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
            Zero evaluation phases and zero profit targets. Simple, transparent rules applied consistently from day one.
          </p>
        </div>

        {/* Account Size Selector Tabs */}
        <div className="mt-12 flex flex-wrap items-end justify-center gap-3">
          {DHAN_INSTANT_TIERS.map((tier) => {
            const active = tier.id === selected.id;
            const promo = Boolean(tier.isLaunchOffer);
            return (
              <div key={tier.id} className="relative pt-5">
                {promo && (
                  <span className="pointer-events-none absolute -top-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                    $1 Special Offer
                  </span>
                )}
                <button
                  onClick={() => setSelectedId(tier.id)}
                  className={
                    promo
                      ? active
                        ? "inline-flex items-center gap-1.5 rounded-xl border-2 border-blue-600 bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 font-mono text-sm font-bold text-white shadow-lg shadow-blue-500/30 ring-2 ring-blue-300/60 transition"
                        : "inline-flex items-center gap-1.5 rounded-xl border-2 border-blue-500 bg-blue-50 px-4 py-2.5 font-mono text-sm font-bold text-blue-700 shadow-md shadow-blue-500/15 transition hover:bg-blue-100"
                      : active
                        ? "rounded-xl bg-blue-600 px-4 py-2.5 font-mono text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition"
                        : "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
                  }
                >
                  {promo && <Sparkles className="h-3.5 w-3.5 shrink-0" />}
                  {formatUsd(tier.accountSizeUsd)}
                </button>
              </div>
            );
          })}
        </div>

        {/* Highlighted Selected Card + Rules Matrix */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div
            className={
              isPromo
                ? "relative overflow-hidden rounded-2xl border-2 border-blue-600 bg-gradient-to-b from-blue-50 via-white to-sky-50/40 p-8 shadow-xl shadow-blue-500/15 lg:col-span-5"
                : "rounded-2xl border-2 border-blue-600 bg-gradient-to-b from-blue-50/60 to-white p-8 shadow-lg lg:col-span-5"
            }
          >
            {isPromo && (
              <div className="-mx-8 -mt-8 mb-6 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-6 py-2.5 text-center text-xs font-bold uppercase tracking-widest text-white">
                Exclusive $1 Launch Offer
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Dhan Instant
              </span>
              {selected.popular && !isPromo && (
                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Popular Choice
                </span>
              )}
            </div>
            <h3 className="mt-2 font-mono text-4xl font-bold text-slate-900">
              {formatUsd(selected.accountSizeUsd)}
            </h3>
            <p className="mt-1 text-sm text-slate-600">Simulated Instant Funding Account</p>

            <div className="mt-6 flex flex-wrap items-baseline gap-2 border-y border-slate-200 py-5">
              <span className="font-mono text-4xl font-extrabold text-blue-600">
                {formatUsd(selected.feeUsd)}
              </span>
              {isPromo ? (
                <span className="font-mono text-sm font-semibold text-slate-600">
                  / ₹84 promotional one-time fee
                </span>
              ) : (
                <span className="text-sm text-slate-500">one-time fee</span>
              )}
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
              {isPromo ? "Get My $1 Account" : "Get Funded Now"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 lg:col-span-7">
            <h4 className="text-lg font-bold text-slate-900">
              Trading Rules for {formatUsd(selected.accountSizeUsd)}
            </h4>
            <p className="mt-1 text-sm text-slate-600">
              Clear, automated risk allowances updated continuously with a daily reset at 00:00 UTC.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                { label: "Daily Drawdown (3%)", value: formatUsd(selected.dailyDrawdownUsd), sub: "Based on higher of balance or equity at 00:00 UTC" },
                { label: "Maximum Drawdown (4%)", value: formatUsd(selected.maxDrawdownUsd), sub: "Fixed below your starting account balance" },
                { label: "Max Floating Loss (1%)", value: formatUsd(selected.maxFloatingLossUsd), sub: "Total open loss across all active positions" },
                { label: "Gross Payout Range", value: `${formatUsd(selected.minPayoutUsd)} – ${formatUsd(selected.maxPayoutUsd)}`, sub: "1% min to 3% max per request (80% trader share)" },
                { label: "Forex Leverage", value: "Up to 1:50", sub: "Metals & Indices up to 1:20" },
                { label: "Minimum Trading Days", value: "None", sub: "No consistency rule or time limit" },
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

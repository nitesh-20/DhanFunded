"use client";

import { useState } from "react";
import { Calculator, ShieldCheck } from "lucide-react";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";

export function CalculatorsSection() {
  const [tierId, setTierId] = useState("tier-10000");
  const [profitInput, setProfitInput] = useState("250");

  const tier =
    DHAN_INSTANT_TIERS.find((t) => t.id === tierId) ?? DHAN_INSTANT_TIERS[2];

  const grossProfit = Math.max(0, Number(profitInput) || 0);
  const cappedEligible = Math.min(grossProfit, tier.maxPayoutUsd);
  const meetsMinimum = grossProfit >= tier.minPayoutUsd;
  const traderShare = cappedEligible * 0.8;
  const firmShare = cappedEligible * 0.2;

  return (
    <section id="calculators" className="border-t border-slate-200 bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Calculator className="h-3.5 w-3.5" />
            Interactive Financial Calculators
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Know Your Exact Risk &amp; Payout Numbers
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Preview exact risk limits and payout ranges using Dhan Instant&apos;s transparent program rules.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Drawdown Calculator */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-bold text-slate-900">Drawdown &amp; Payout Limits</h3>
            <p className="mt-1 text-xs text-slate-500">Select an account size to inspect exact allowances.</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {DHAN_INSTANT_TIERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTierId(t.id)}
                  className={
                    t.id === tier.id
                      ? "rounded-lg bg-blue-600 px-3 py-1.5 font-mono text-xs font-semibold text-white"
                      : "rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 hover:bg-blue-50"
                  }
                >
                  {formatUsd(t.accountSizeUsd)}
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              {[
                { label: "Daily Drawdown (3%)", val: formatUsd(tier.dailyDrawdownUsd, 2) },
                { label: "Static Max DD (4%)", val: formatUsd(tier.maxDrawdownUsd, 2) },
                { label: "Max Floating Loss (1%)", val: formatUsd(tier.maxFloatingLossUsd, 2) },
                { label: "Payout Range (1%–3%)", val: `${formatUsd(tier.minPayoutUsd)} – ${formatUsd(tier.maxPayoutUsd)}` },
              ].map((row) => (
                <div key={row.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">{row.label}</p>
                  <p className="mt-1 font-mono text-base font-bold text-slate-900">{row.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Profit Split Calculator */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-bold text-slate-900">80/20 Profit Split Calculator</h3>
            <p className="mt-1 text-xs text-slate-500">
              Enter realized profit for your selected {formatUsd(tier.accountSizeUsd)} account.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700">
                Realized Profit (USD)
              </label>
              <input
                type="number"
                min={0}
                value={profitInput}
                onChange={(e) => setProfitInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 font-mono text-base font-bold text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div className="mt-6 space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Eligible Request Amount (max 3%)</span>
                <span className="font-mono font-semibold text-slate-900">{formatUsd(cappedEligible, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Trader Share (80%)</span>
                <span className="font-mono font-bold text-emerald-600">{formatUsd(traderShare, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Firm Share (20%)</span>
                <span className="font-mono font-semibold text-slate-700">{formatUsd(firmShare, 2)}</span>
              </div>
            </div>

            <p className={`mt-3 flex items-center gap-1.5 text-xs ${meetsMinimum ? "text-emerald-700" : "text-amber-700"}`}>
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {meetsMinimum
                ? `Eligible for daily request review (illustrative estimate; KYC & reconciliation required).`
                : `Minimum payout for ${formatUsd(tier.accountSizeUsd)} is ${formatUsd(tier.minPayoutUsd, 2)} (1%).`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Zap } from "lucide-react";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

const SCENARIOS = [
  { id: "PROFIT_TRADE", label: "Profitable Trade (+$150)" },
  { id: "LOSS_TRADE", label: "Losing Trade (-$100)" },
  { id: "FLOATING_LOSS_BREACH", label: "Floating Loss Violation (1%)" },
  { id: "DAILY_DD_BREACH", label: "Daily Drawdown Violation (3%)" },
  { id: "MAX_DD_BREACH", label: "Max Drawdown Violation (4%)" },
  { id: "DAILY_RESET", label: "Daily Reset (00:00 UTC)" },
  { id: "REINSTATE", label: "Reinstate Account" },
];

export default function AdminPage() {
  const [section, setSection] = useState<"overview" | "products" | "simulator" | "upi" | "payouts" | "audit">("overview");
  const [simResult, setSimResult] = useState<string>("");
  const [simBusy, setSimBusy] = useState(false);
  const [upiSubs, setUpiSubs] = useState<Array<{ id: string; orderNumber: string; tierName: string; expectedUsd: string; utrNumber: string; status: string }>>([]);
  const [upiMsg, setUpiMsg] = useState("");

  async function loadUpiSubmissions() {
    setUpiMsg("");
    try {
      const res = await apiFetch<{ submissions: typeof upiSubs }>("/admin/upi-submissions");
      setUpiSubs(res.submissions);
    } catch (err) {
      setUpiMsg(err instanceof Error ? `${err.message} (Sign in as Admin at /login)` : "Could not load submissions.");
    }
  }

  async function reviewUpi(id: string, action: "approve" | "reject") {
    try {
      await apiFetch(`/admin/upi-submissions/${id}/${action}`, { method: "POST" });
      await loadUpiSubmissions();
      setUpiMsg(`Submission ${id} ${action}d.`);
    } catch (err) {
      setUpiMsg(err instanceof Error ? err.message : "Action failed.");
    }
  }

  async function runScenario(scenario: string) {
    setSimBusy(true);
    setSimResult("");
    try {
      const res = await apiFetch<{ note: string; account: { status: string; currentBalanceUsd: string; currentEquityUsd: string } }>(
        "/admin/accounts/acc-demo-10k/simulate",
        {
          method: "POST",
          body: JSON.stringify({ scenario }),
        },
      );
      setSimResult(`${res.note} → Status: ${res.account.status} | Balance: $${res.account.currentBalanceUsd} | Equity: $${res.account.currentEquityUsd}`);
    } catch (err) {
      setSimResult(err instanceof Error ? `${err.message} (Sign in as Admin at /login first)` : "Simulation request failed.");
    } finally {
      setSimBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-slate-200 bg-[#0B1220] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/">
              <DhanFundedLogo variant="light" animated={false} />
            </Link>
            <span className="rounded-full bg-blue-600/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
              Admin Control Panel (Sandbox)
            </span>
          </div>
          <Link href="/dashboard" className="text-xs font-medium text-sky-300 hover:text-white">
            Trader Portal →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview" },
            { id: "products", label: "Product & Rules Config" },
            { id: "upi", label: "UPI Verification" },
            { id: "simulator", label: "Trading Simulator" },
            { id: "payouts", label: "Payout Queue" },
            { id: "audit", label: "Audit Log" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSection(t.id as typeof section);
                if (t.id === "upi") loadUpiSubmissions();
              }}
              className={
                section === t.id
                  ? "rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                  : "rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {section === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Environment Mode", value: "SANDBOX" },
                { label: "Live Payments", value: "DISABLED" },
                { label: "Live MT5 Provisioning", value: "DISABLED" },
                { label: "RBAC Roles Defined", value: "6 Roles" },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">{m.label}</p>
                  <p className="mt-1 font-mono text-xl font-bold text-slate-900">{m.value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-sm text-blue-900">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                Production Activation Gate Active
              </div>
              <p className="mt-1 text-blue-800">
                All live financial actions stay disabled until merchant approval, licensed MT5 Manager API access, and legal/compliance review are completed.
              </p>
            </div>
          </div>
        )}

        {section === "products" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Account Size</th>
                  <th className="px-5 py-3">Initial Fee*</th>
                  <th className="px-5 py-3">Daily DD</th>
                  <th className="px-5 py-3">Max DD</th>
                  <th className="px-5 py-3">Floating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-xs">
                {DHAN_INSTANT_TIERS.map((t) => (
                  <tr key={t.id}>
                    <td className="px-5 py-3 font-semibold text-blue-600">{t.sku}</td>
                    <td className="px-5 py-3">{formatUsd(t.accountSizeUsd)}</td>
                    <td className="px-5 py-3">{formatUsd(t.feeUsd)}</td>
                    <td className="px-5 py-3">{formatUsd(t.dailyDrawdownUsd)} (3%)</td>
                    <td className="px-5 py-3">{formatUsd(t.maxDrawdownUsd)} (4%)</td>
                    <td className="px-5 py-3">{formatUsd(t.maxFloatingLossUsd)} (1%)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {section === "upi" && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">Manual UPI Payment Verification</h2>
              <button onClick={loadUpiSubmissions} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                Refresh Queue
              </button>
            </div>
            {upiMsg && <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800">{upiMsg}</div>}
            {upiSubs.length === 0 ? (
              <p className="text-sm text-slate-500">No pending UPI UTR submissions yet. Submit one at /checkout?tier=tier-2500.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {upiSubs.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <p className="font-mono font-bold text-slate-900">{s.orderNumber} · UTR: {s.utrNumber}</p>
                      <p className="text-slate-600">{s.tierName} · ${s.expectedUsd} · Status: <strong>{s.status}</strong></p>
                    </div>
                    {s.status === "PENDING_VERIFICATION" && (
                      <div className="flex gap-2">
                        <button onClick={() => reviewUpi(s.id, "approve")} className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700">
                          Approve &amp; Provision
                        </button>
                        <button onClick={() => reviewUpi(s.id, "reject")} className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700">
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {section === "simulator" && (
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Zap className="h-4 w-4 text-blue-600" />
                  Sandbox Trading Simulator (DFSIM-482910)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Trigger deterministic risk scenarios against the live API. Disabled automatically in production mode.
                </p>
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                Admin Only · Sandbox Only
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  disabled={simBusy}
                  onClick={() => runScenario(s.id)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {simResult && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 font-mono text-xs text-blue-900">
                {simResult}
              </div>
            )}
          </div>
        )}

        {section === "payouts" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No live payout requests exist in sandbox mode. Verified payout requests require dual approval for high-value settlements and KYC/AML clearance.
          </div>
        )}

        {section === "audit" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            All sensitive admin actions (simulation triggers, reinstatement, fee edits, payout approvals, KYC reviews) are logged to <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">AuditLog</code>.
          </div>
        )}
      </main>
    </div>
  );
}

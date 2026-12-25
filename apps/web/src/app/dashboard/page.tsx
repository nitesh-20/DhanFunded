"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Award,
  CreditCard,
  Eye,
  EyeOff,
  History,
  LayoutDashboard,
  LifeBuoy,
  ShieldAlert,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";
import {
  DEMO_ACCOUNTS,
  DEMO_DAILY_PNL,
  DEMO_EQUITY_SERIES,
  DEMO_TRADES,
} from "@/lib/data";
import { formatUsd } from "@/lib/utils";
import { apiFetch } from "@/lib/api";

type TabKey = "overview" | "accounts" | "risk" | "history" | "payouts" | "affiliate" | "support";

const SIDEBAR_ITEMS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "accounts", label: "My Accounts", icon: CreditCard },
  { key: "risk", label: "Risk Monitor", icon: ShieldAlert },
  { key: "history", label: "Trading History", icon: History },
  { key: "payouts", label: "Payouts", icon: Wallet },
  { key: "affiliate", label: "Affiliate", icon: Users },
  { key: "support", label: "Support", icon: LifeBuoy },
];

export default function DashboardPage() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [revealPass, setRevealPass] = useState(false);
  const [payoutAmt, setPayoutAmt] = useState("250");
  const [payoutSubmitted, setPayoutSubmitted] = useState(false);
  const [payoutError, setPayoutError] = useState("");

  const primary = DEMO_ACCOUNTS[0];
  const dailyPct = Math.round((primary.dailyUsed / primary.dailyDdLimit) * 100);
  const maxPct = Math.round((primary.maxUsed / primary.maxDdLimit) * 100);
  const floatPct = Math.round((primary.floatingLossUsed / primary.floatingLossLimit) * 100);
  const traderNet = (Number(payoutAmt || 0) * 0.8).toFixed(2);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar — Clean white/blue matching reference */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Link href="/">
            <DhanFundedLogo variant="dark" animated={false} />
          </Link>
        </div>

        <div className="p-3">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Trader Portal
          </p>
          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={
                    active
                      ? "flex w-full items-center gap-2.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm"
                      : "flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-3.5">
            <p className="text-xs font-semibold text-blue-900">Need another account?</p>
            <p className="mt-1 text-[11px] text-blue-700">Add a Dhan Instant sandbox account.</p>
            <Link
              href="/checkout"
              className="mt-3 block rounded-lg bg-blue-600 py-2 text-center text-xs font-semibold text-white hover:bg-blue-700"
            >
              Buy Account
            </Link>
          </div>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4 text-xs text-slate-500">
          <Link href="/admin" className="font-semibold text-blue-600 hover:underline">
            Switch to Admin Portal →
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900">
                {SIDEBAR_ITEMS.find((i) => i.key === tab)?.label}
              </h1>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                Sandbox Demo Data
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Active Account: <span className="font-mono font-semibold text-slate-700">{primary.loginId}</span> · {primary.tierName}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:hidden">
            {SIDEBAR_ITEMS.map((i) => (
              <button
                key={i.key}
                onClick={() => setTab(i.key)}
                className={
                  tab === i.key
                    ? "rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                    : "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600"
                }
              >
                {i.label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 p-6">
          {tab === "overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Funded Balance", value: "$35,000.00", sub: "2 active sandbox accounts", tone: "text-slate-900" },
                  { label: "Combined Equity", value: "$35,663.00", sub: "+$663.00 (+1.89%)", tone: "text-emerald-600" },
                  { label: "Available Payout (Est.)", value: "$530.40", sub: "80% trader share (eligible)", tone: "text-blue-600" },
                  { label: "Daily Reset In", value: "00:00 UTC", sub: "Deterministic reset boundary", tone: "text-slate-900" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                    <p className={`mt-1.5 font-mono text-2xl font-bold ${kpi.tone}`}>{kpi.value}</p>
                    <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Equity Curve — $10,000 Dhan Instant</h2>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <Activity className="h-3.5 w-3.5" /> Safe
                    </span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={DEMO_EQUITY_SERIES} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                        <defs>
                          <linearGradient id="dashEq" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                        <YAxis domain={[9500, 10450]} stroke="#64748B" fontSize={12} />
                        <Tooltip />
                        <Area type="monotone" dataKey="equity" stroke="#2563EB" strokeWidth={2.5} fill="url(#dashEq)" name="Equity ($)" />
                        <Area type="monotone" dataKey="floor" stroke="#DC2626" strokeDasharray="4 4" strokeWidth={1.5} fill="none" name="Max DD Floor ($)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
                  <h2 className="mb-4 text-sm font-bold text-slate-900">Daily P&amp;L ($)</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={DEMO_DAILY_PNL}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                        <YAxis stroke="#64748B" fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="pnl" fill="#2563EB" radius={[6, 6, 0, 0]} name="PnL ($)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "accounts" && (
            <div className="grid gap-5 md:grid-cols-2">
              {DEMO_ACCOUNTS.map((acct) => (
                <div key={acct.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-blue-600">{acct.loginId}</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {acct.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">{acct.tierName}</h3>
                  <p className="text-xs text-slate-500">{acct.platform} · {acct.server}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Balance</p>
                      <p className="font-mono font-bold text-slate-900">{formatUsd(acct.balance, 2)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Equity</p>
                      <p className="font-mono font-bold text-emerald-600">{formatUsd(acct.equity, 2)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                    <span className="text-slate-600">
                      Sandbox Password:{" "}
                      <span className="font-mono font-semibold text-slate-900">
                        {revealPass ? "Sb!DemoOnly94" : "••••••••••••"}
                      </span>
                    </span>
                    <button onClick={() => setRevealPass((v) => !v)} className="text-blue-600">
                      {revealPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "risk" && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Automated Risk Monitor ({primary.loginId})</h2>
              {[
                { label: "Daily Drawdown (3%)", used: primary.dailyUsed, limit: primary.dailyDdLimit, pct: dailyPct },
                { label: "Maximum Static Drawdown (4%)", used: primary.maxUsed, limit: primary.maxDdLimit, pct: maxPct },
                { label: "Aggregate Floating Loss (1%)", used: primary.floatingLossUsed, limit: primary.floatingLossLimit, pct: floatPct },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-800">{m.label}</span>
                    <span className="font-mono text-slate-600">
                      {formatUsd(m.used, 2)} / {formatUsd(m.limit, 2)} ({m.pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${m.pct >= 75 ? "bg-red-500" : m.pct >= 45 ? "bg-amber-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.max(m.pct, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "history" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Ticket</th>
                    <th className="px-5 py-3">Symbol</th>
                    <th className="px-5 py-3">Side</th>
                    <th className="px-5 py-3">Lots</th>
                    <th className="px-5 py-3">Open</th>
                    <th className="px-5 py-3">Close</th>
                    <th className="px-5 py-3">Realized P&amp;L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-xs">
                  {DEMO_TRADES.map((t) => (
                    <tr key={t.ticket}>
                      <td className="px-5 py-3.5 text-slate-600">{t.ticket}</td>
                      <td className="px-5 py-3.5 font-sans font-semibold text-slate-900">{t.symbol}</td>
                      <td className="px-5 py-3.5">{t.side}</td>
                      <td className="px-5 py-3.5">{t.lots}</td>
                      <td className="px-5 py-3.5">{t.open}</td>
                      <td className="px-5 py-3.5">{t.close}</td>
                      <td className={`px-5 py-3.5 font-bold ${t.pnl.startsWith("+") ? "text-emerald-600" : "text-red-600"}`}>
                        ${t.pnl}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "payouts" && (
            <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Request Payout (Sandbox)</h2>
              <p className="mt-1 text-sm text-slate-600">
                Eligible range for $10,000 account: <span className="font-mono font-semibold">$100.00 – $300.00</span> (80/20 split).
              </p>

              {payoutSubmitted ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <Award className="mb-1 h-5 w-5" />
                  <strong>Sandbox Payout Requested:</strong> ${payoutAmt} gross (${traderNet} trader share). Requires KYC & reconciliation before completion.
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPayoutError("");
                    try {
                      await apiFetch("/payouts", {
                        method: "POST",
                        body: JSON.stringify({
                          tradingAccountId: "acc-demo-10k",
                          requestedAmountUsd: Number(payoutAmt).toFixed(2),
                          payoutMethod: "BANK_TRANSFER",
                          destinationSummary: "Verified Sandbox Account",
                        }),
                      });
                      setPayoutSubmitted(true);
                    } catch (err) {
                      setPayoutError(err instanceof Error ? err.message : "Payout request failed.");
                    }
                  }}
                  className="mt-5 space-y-4"
                >
                  {payoutError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {payoutError}
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Requested Amount (USD)</label>
                    <input
                      type="number"
                      min={100}
                      max={300}
                      value={payoutAmt}
                      onChange={(e) => setPayoutAmt(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-blue-600"
                    />
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Trader Net Share (80%)</span>
                      <span className="font-mono font-bold text-emerald-700">${traderNet}</span>
                    </div>
                  </div>
                  <button className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                    Submit Sandbox Payout Request
                  </button>
                </form>
              )}
            </div>
          )}

          {tab === "affiliate" && (
            <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Affiliate Referral Center</h2>
              <p className="mt-1 text-sm text-slate-600">Share your unique sandbox referral link:</p>
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-xs text-blue-700">
                https://dhanfunded.example.com/register?ref=DF-SANDBOX-01
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Commissions are credited strictly after verified purchases and reversed on refund/chargeback.
              </p>
            </div>
          )}

          {tab === "support" && (
            <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Support Tickets</h2>
              <p className="mt-1 text-sm text-slate-600">Need help with risk rules or provisioning?</p>
              <Link href="/contact" className="mt-4 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Create Support Ticket
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

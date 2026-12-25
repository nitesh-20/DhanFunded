"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";
import { DHAN_INSTANT_TIERS } from "@/lib/data";
import { formatUsd } from "@/lib/utils";

export default function AdminPage() {
  const [section, setSection] = useState<"overview" | "products" | "payouts" | "audit">("overview");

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
            { id: "payouts", label: "Payout Queue" },
            { id: "audit", label: "Audit Log" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSection(t.id as typeof section)}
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

        {section === "payouts" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            No live payout requests exist in sandbox mode. Verified payout requests require dual approval for high-value settlements and KYC/AML clearance.
          </div>
        )}

        {section === "audit" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            All sensitive admin actions (reinstatement, fee edits, payout approvals, KYC reviews) are modeled for immutable storage in <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">AuditLog</code>.
          </div>
        )}
      </main>
    </div>
  );
}

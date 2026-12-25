"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Trash2, Upload, Zap } from "lucide-react";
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

interface UpiSettings {
  enabled: boolean;
  upiId: string;
  recipientName: string;
  usdToInrRate: string;
  promoFixedInr: string;
  instructions: string;
  qrImageDataUrl: string | null;
}

export default function AdminPage() {
  const [section, setSection] = useState<"overview" | "products" | "payment-settings" | "upi" | "simulator" | "payouts" | "audit">("overview");
  const [simResult, setSimResult] = useState("");
  const [simBusy, setSimBusy] = useState(false);

  const [upiSubs, setUpiSubs] = useState<Array<{ id: string; orderNumber: string; tierName: string; expectedUsd: string; utrNumber: string; status: string }>>([]);
  const [upiMsg, setUpiMsg] = useState("");

  const [upiSettings, setUpiSettings] = useState<UpiSettings>({
    enabled: true,
    upiId: "",
    recipientName: "",
    usdToInrRate: "84",
    promoFixedInr: "84",
    instructions: "Scan the QR code or copy the UPI ID to complete your transfer, then submit the UTR / transaction reference below for verification.",
    qrImageDataUrl: null,
  });
  const [settingsMsg, setSettingsMsg] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  async function loadUpiSettings() {
    try {
      const cfg = await apiFetch<UpiSettings>("/payments/upi/config");
      setUpiSettings({
        enabled: cfg.enabled,
        upiId: cfg.upiId ?? "",
        recipientName: cfg.recipientName ?? "",
        usdToInrRate: cfg.usdToInrRate ?? "84",
        promoFixedInr: cfg.promoFixedInr ?? "84",
        instructions: cfg.instructions ?? "",
        qrImageDataUrl: cfg.qrImageDataUrl ?? null,
      });
    } catch {
      // ignore if API offline
    }
  }

  useEffect(() => {
    loadUpiSettings();
  }, []);

  function handleQrUpload(file: File | null) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setSettingsMsg("Please upload a PNG, JPG, or WEBP image.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUpiSettings((prev) => ({ ...prev, qrImageDataUrl: reader.result as string }));
        setSettingsMsg("QR image loaded. Click Save Payment Settings to persist.");
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      await apiFetch("/admin/payments/upi/settings", {
        method: "PUT",
        body: JSON.stringify(upiSettings),
      });
      setSettingsMsg("Manual UPI settings saved securely (persists across restarts).");
    } catch (err) {
      setSettingsMsg(err instanceof Error ? `${err.message} — Sign in as Admin at /login first.` : "Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  }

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
        { method: "POST", body: JSON.stringify({ scenario }) },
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
              Admin Control Panel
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
            { id: "payment-settings", label: "Settings → Manual UPI" },
            { id: "upi", label: "UPI Verification" },
            { id: "products", label: "Product & Rules Config" },
            { id: "simulator", label: "Trading Simulator" },
            { id: "payouts", label: "Payout Queue" },
            { id: "audit", label: "Audit Log" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSection(t.id as typeof section);
                if (t.id === "upi") loadUpiSubmissions();
                if (t.id === "payment-settings") loadUpiSettings();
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

        {section === "payment-settings" && (
          <form onSubmit={saveSettings} className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Settings → Payment Methods → Manual UPI</h2>
                  <p className="text-xs text-slate-500">Stored locally in gitignored storage — never committed to GitHub.</p>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={upiSettings.enabled}
                    onChange={(e) => setUpiSettings((p) => ({ ...p, enabled: e.target.checked }))}
                  />
                  Enabled
                </label>
              </div>

              {settingsMsg && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
                  {settingsMsg}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">UPI ID</label>
                  <input
                    value={upiSettings.upiId}
                    onChange={(e) => setUpiSettings((p) => ({ ...p, upiId: e.target.value }))}
                    placeholder="yourname@bank"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Recipient Name</label>
                  <input
                    value={upiSettings.recipientName}
                    onChange={(e) => setUpiSettings((p) => ({ ...p, recipientName: e.target.value }))}
                    placeholder="Account holder name"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">USD-to-INR Rate</label>
                  <input
                    type="number"
                    step="0.01"
                    value={upiSettings.usdToInrRate}
                    onChange={(e) => setUpiSettings((p) => ({ ...p, usdToInrRate: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Fixed $1 Launch Offer INR Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={upiSettings.promoFixedInr}
                    onChange={(e) => setUpiSettings((p) => ({ ...p, promoFixedInr: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Payment Instructions</label>
                <textarea
                  rows={3}
                  value={upiSettings.instructions}
                  onChange={(e) => setUpiSettings((p) => ({ ...p, instructions: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save Payment Settings"}
              </button>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h3 className="text-sm font-bold text-slate-900">UPI QR Code Image</h3>
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-4">
                {upiSettings.qrImageDataUrl ? (
                  <img
                    src={upiSettings.qrImageDataUrl}
                    alt="Configured UPI QR Preview"
                    className="max-h-64 w-auto rounded-lg border border-slate-200 bg-white object-contain p-2 shadow-sm"
                  />
                ) : (
                  <p className="text-center text-xs text-slate-500">
                    No QR code uploaded yet.<br />Upload PNG, JPG, or WEBP below.
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700">
                  <Upload className="h-4 w-4" />
                  {upiSettings.qrImageDataUrl ? "Replace QR" : "Upload QR Code"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleQrUpload(e.target.files?.[0] ?? null)}
                  />
                </label>
                {upiSettings.qrImageDataUrl && (
                  <button
                    type="button"
                    onClick={() => setUpiSettings((p) => ({ ...p, qrImageDataUrl: null }))}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Requires Admin login (<code className="font-mono">admin@dhanfunded.example.com</code>) to save.
              </p>
            </div>
          </form>
        )}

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
                Open <strong>Settings → Manual UPI</strong> above to upload your QR code and edit your UPI ID without touching source code.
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
            No live payout requests exist in sandbox mode. Verified payout requests require dual approval and KYC/AML clearance.
          </div>
        )}

        {section === "audit" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            All sensitive admin actions (UPI settings updates, simulation triggers, approvals, rejections) are recorded in <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">AuditLog</code>.
          </div>
        )}
      </main>
    </div>
  );
}

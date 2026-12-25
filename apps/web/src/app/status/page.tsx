import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const SERVICES = [
  { name: "Public Web Application", status: "Operational (Sandbox)", ok: true },
  { name: "Deterministic Risk Engine", status: "Operational (decimal.js)", ok: true },
  { name: "MT5 Sandbox Adapter", status: "Operational (Simulated)", ok: true },
  { name: "Live Payment Gateway", status: "Disabled — Pending Merchant Approval", ok: false },
  { name: "Live MT5 Manager API", status: "Disabled — Pending Broker Licensing", ok: false },
  { name: "Live Payout Processing", status: "Disabled — Pending Compliance Review", ok: false },
];

export default function StatusPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-slate-900">Platform Status</h1>
        <p className="mt-2 text-sm text-slate-600">Real-time environment separation between sandbox services and gated live integrations.</p>
        <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {SERVICES.map((s) => (
            <div key={s.name} className="flex items-center justify-between px-6 py-4">
              <span className="text-sm font-semibold text-slate-900">{s.name}</span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${s.ok ? "text-emerald-700" : "text-amber-700"}`}>
                {s.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                {s.status}
              </span>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

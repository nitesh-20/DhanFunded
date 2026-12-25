import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PayoutsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Payouts & Profit Split</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Dhan Instant provides daily payout eligibility with an 80% trader / 20% firm profit split. Daily eligibility does not guarantee instant settlement; every payout undergoes KYC verification, trading reconciliation, and double-entry ledger posting.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-medium text-slate-500">Profit Split</p>
            <p className="mt-1 font-mono text-3xl font-bold text-blue-600">80% / 20%</p>
            <p className="mt-2 text-sm text-slate-600">Trader retains 80% of eligible realized profit requests.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-medium text-slate-500">Minimum / Maximum</p>
            <p className="mt-1 font-mono text-3xl font-bold text-slate-900">1% – 3%</p>
            <p className="mt-2 text-sm text-slate-600">Percentage of initial account balance per request.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-medium text-slate-500">Status</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-600">Sandbox Mode</p>
            <p className="mt-2 text-sm text-slate-600">Live payouts remain disabled pending commercial approval.</p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Verified Payout Records</h2>
          <p className="mt-2 text-sm text-slate-600">
            No live payout records exist yet because the platform is operating in Sandbox Mode. We never fabricate payout totals or transaction IDs.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Test Payout Request in Dashboard
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function AffiliatePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Affiliate Program
        </span>
        <h1 className="mt-3 text-4xl font-bold text-slate-900">Earn With Verified Referrals</h1>
        <p className="mt-3 text-slate-600">
          Share your unique referral link and earn configurable commissions on verified eligible Dhan Instant purchases. Refunds and chargebacks automatically reverse pending commissions.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs text-slate-500">Tracking</p>
            <p className="mt-1 text-lg font-bold text-slate-900">Unique Codes</p>
            <p className="mt-1 text-sm text-slate-600">Click and conversion attribution stored in PostgreSQL.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs text-slate-500">Protection</p>
            <p className="mt-1 text-lg font-bold text-slate-900">Fraud Controls</p>
            <p className="mt-1 text-sm text-slate-600">Self-referral blocking and chargeback reversal ledger.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs text-slate-500">Settlement</p>
            <p className="mt-1 text-lg font-bold text-slate-900">Admin Verified</p>
            <p className="mt-1 text-sm text-slate-600">Commissions unlock only after verified payment confirmation.</p>
          </div>
        </div>
        <Link href="/dashboard" className="mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
          Open Affiliate Tab in Dashboard
        </Link>
      </main>
      <Footer />
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LaunchOfferBanner } from "@/components/home/LaunchOfferBanner";

export default function LaunchOfferPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <LaunchOfferBanner />
      <Navbar dark />

      {/* Promotional Hero */}
      <section className="relative overflow-hidden bg-[#0B1220] py-20 text-white">
        <div className="bg-hero-grid absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-blue-600/30 blur-[120px]" />
        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            DhanFunded $1 Launch Offer · Sandbox Preview
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
            $2,500 Instant Funding.{" "}
            <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              Just $1.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-300 sm:text-lg">
            Start your DhanFunded journey with our special launch offer. No evaluation phases. No profit targets. Simple, transparent trading rules.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/checkout?tier=tier-2500"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
            >
              Get My $1 Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rules"
              className="rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              View Trading Rules
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Simulated instant funding account in sandbox mode. No fake scarcity, no hidden original prices.
          </p>
        </div>
      </section>

      {/* Specifications */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold text-slate-900">
          Exact $2,500 Account Specifications
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Account Size", val: "$2,500.00", sub: "Dhan Instant (Zero Evaluation)" },
            { label: "Launch Purchase Fee", val: "$1.00", sub: "Configurable INR equivalent at checkout" },
            { label: "Daily Drawdown (3%)", val: "$75.00", sub: "From max(balance, equity) at 00:00 UTC" },
            { label: "Maximum Drawdown (4%)", val: "$100.00", sub: "Static from initial balance" },
            { label: "Max Floating Loss (1%)", val: "$25.00", sub: "Aggregate across all open positions" },
            { label: "Payout Range (1%–3%)", val: "$25.00 – $75.00", sub: "80% trader / 20% firm profit split" },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-blue-600">{item.val}</p>
              <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h3 className="text-lg font-bold text-slate-900">Included Trading Conditions</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {[
                "Evaluation Phases: None",
                "Profit Target: None",
                "Minimum Trading Days: None",
                "Consistency Rule: None",
                "Payout Eligibility: Daily (subject to KYC & reconciliation)",
                "Platform: MT5 (Sandbox Simulator in current environment)",
              ].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-7">
            <h3 className="flex items-center gap-2 text-lg font-bold text-blue-950">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              Payment &amp; Environment Notice
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-blue-900">
              Checkout supports the sandbox manual UPI verification workflow (UTR submission + admin bank reconciliation). Personal QR images and personal UPI IDs are **never** committed to the public repository and real customer collection remains disabled until merchant authorization and legal review are completed.
            </p>
            <Link
              href="/checkout?tier=tier-2500"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Proceed to $1 Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

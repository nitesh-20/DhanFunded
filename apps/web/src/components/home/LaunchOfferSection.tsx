"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, ShieldAlert, Sparkles } from "lucide-react";

const SPECS = [
  { rule: "Account Size", value: "$2,500" },
  { rule: "Purchase Fee", value: "$1 / ₹84" },
  { rule: "Daily Drawdown", value: "3% — $75" },
  { rule: "Maximum Drawdown", value: "4% — $100" },
  { rule: "Maximum Floating Loss", value: "1% — $25" },
  { rule: "Profit Split", value: "80%" },
  { rule: "Min Gross Payout Threshold", value: "$25" },
  { rule: "Max Gross Payout Per Request", value: "$75" },
  { rule: "Payout Eligibility", value: "Daily*" },
  { rule: "Minimum Trading Days", value: "None" },
  { rule: "Consistency Rule", value: "None" },
];

export function LaunchOfferSection() {
  return (
    <section
      id="launch-offer"
      className="relative scroll-mt-20 overflow-hidden bg-[#0B1220] py-16 text-white sm:py-20"
    >
      <div className="bg-hero-grid absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -top-24 right-1/4 h-[380px] w-[600px] rounded-full bg-blue-600/25 blur-[110px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Launch Special
          </span>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            $2,500 Instant Account.{" "}
            <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
              Just $1.
            </span>
          </h2>
          <p className="mt-3 text-base text-slate-300 sm:text-lg">
            One-time promotional fee of <strong className="text-white">₹84</strong>. Start trading immediately with transparent rules and no evaluation hurdles.
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm text-slate-200 sm:grid-cols-2">
            {[
              "No evaluation phases",
              "No profit target",
              "80% profit split under program terms",
              "Daily payout eligibility*",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/checkout?tier=tier-2500"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
            >
              Get My $1 Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rules"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Trading Rules
            </Link>
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-amber-300/90">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            Simulated account in sandbox mode. *Subject to verification and applicable program terms.
          </p>
        </motion.div>

        {/* Right Column — Compact Specifications Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="rounded-2xl border border-sky-400/25 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl lg:col-span-6"
        >
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-base font-bold text-white">Complete Trading Specifications</h3>
            <span className="rounded-full bg-blue-600 px-3 py-1 font-mono text-xs font-bold text-white">
              $1 / ₹84
            </span>
          </div>

          <div className="divide-y divide-white/10 text-xs sm:text-sm">
            {SPECS.map((row) => (
              <div key={row.rule} className="flex items-center justify-between py-2">
                <span className="text-slate-300">{row.rule}</span>
                <span className="font-mono font-semibold text-white">{row.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

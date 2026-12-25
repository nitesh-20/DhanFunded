"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LaunchOfferBanner } from "@/components/home/LaunchOfferBanner";
import { LaunchOfferSection } from "@/components/home/LaunchOfferSection";
import { HeroChartPreview } from "@/components/home/HeroChartPreview";
import { PricingSection } from "@/components/home/PricingSection";
import { CalculatorsSection } from "@/components/home/CalculatorsSection";
import { FAQ_ITEMS } from "@/lib/data";

const FEATURES = [
  { icon: Zap, title: "Instant Account Access", desc: "Skip multi-phase evaluations and start trading on a simulated funded account immediately after provisioning." },
  { icon: ShieldCheck, title: "Zero Evaluation Phases", desc: "One transparent model — Dhan Instant. No confusing 1-step or 2-step challenge hoops." },
  { icon: Sparkles, title: "No Profit Target", desc: "Trade at your own pace with unlimited trading days and zero artificial consistency hurdles." },
  { icon: Cpu, title: "Automated Risk Monitoring", desc: "Real-time monitoring tracks your daily drawdown, fixed maximum drawdown, and open floating loss clearly." },
  { icon: SlidersHorizontal, title: "Clear, Locked-In Rules", desc: "The exact trading rules you see at checkout stay attached to your account from day one." },
  { icon: Lock, title: "Secure Financial Ledger", desc: "AES-256-GCM credential encryption, HMAC-signed webhooks, and double-entry immutable payout accounting." },
];

const STEPS = [
  { num: "01", title: "Choose Your Account", desc: "Select a Dhan Instant size from $1,500 to $100,000 and review exact drawdown limits." },
  { num: "02", title: "Complete Purchase", desc: "Apply optional promo codes, accept versioned trading rules, and complete verified payment." },
  { num: "03", title: "Receive Credentials", desc: "Our durable provisioning queue assigns your trading account and encrypts credentials securely." },
  { num: "04", title: "Trade & Request Payouts", desc: "Track risk metrics in real time and request eligible payouts (80% trader / 20% firm split)." },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <LaunchOfferBanner />
      <Navbar dark />

      {/* Hero Section — Dark Navy inspired by uploaded reference */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div className="bg-hero-grid absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[820px] -translate-x-1/2 rounded-full bg-blue-600/25 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
                Your Skill. Our Capital. Your Freedom.
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Trade Without Limits.{" "}
                <span className="bg-gradient-to-r from-sky-400 to-blue-500 bg-clip-text text-transparent">
                  Get Funded Instantly.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Access instant funding without evaluation phases or profit targets. Trade with discipline, follow transparent rules, and unlock your potential.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/checkout?tier=tier-10000"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                >
                  Get Funded Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/rules"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                >
                  Explore Trading Rules
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-slate-400">
                <span>• Zero Evaluation Phases</span>
                <span>• 80/20 Profit Split</span>
                <span>• UTC Deterministic Risk Engine</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <HeroChartPreview />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust & Core Features */}
      <section className="bg-light-grid py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Transparent, Disciplined Trading
            </h2>
            <p className="mt-3 text-slate-600">
              Institutional-grade infrastructure with no hidden rules, fake trader counts, or fabricated payout claims.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How DhanFunded Works
            </h2>
            <p className="mt-2 text-slate-600">Four streamlined steps from selection to payout eligibility.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.num} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <span className="font-mono text-sm font-bold text-blue-600">{s.num}</span>
                <h3 className="mt-2 text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated $2,500 for $1 Launch Offer Section (Moved from /launch-offer) */}
      <LaunchOfferSection />

      {/* Interactive Pricing */}
      <PricingSection />

      {/* Interactive Financial Calculators */}
      <CalculatorsSection />

      {/* FAQ Accordion */}
      <section className="border-t border-slate-200 bg-slate-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-xl border border-slate-200 bg-white">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#0B1220] py-20 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your Next Trading Opportunity Starts Here.
          </h2>
          <p className="mt-3 text-slate-300">
            Explore the Dhan Instant sandbox dashboard or start a simulated account purchase flow.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/checkout?tier=tier-10000"
              className="rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Get Funded Instantly
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-white/20 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Open Demo Dashboard
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

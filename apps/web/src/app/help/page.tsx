import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-slate-900">Help Center</h1>
        <p className="mt-2 text-slate-600">Guides for Dhan Instant rules, MT5 sandbox provisioning, and payout eligibility.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {[
            { title: "Understanding Trading Rules", href: "/rules", desc: "Daily 3% DD, static 4% max DD, and 1% aggregate floating loss." },
            { title: "Frequently Asked Questions", href: "/faq", desc: "Search answers across funding, risk, payouts, and sandbox mode." },
            { title: "Payout Process", href: "/payouts", desc: "Profit split, KYC requirements, and reconciliation workflow." },
            { title: "Platform Status", href: "/status", desc: "Live service status for web, API, risk engine, and sandbox adapters." },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-300 hover:shadow-sm">
              <h2 className="font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-slate-900">About DhanFunded</h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          DhanFunded was designed to strip away the complexity and opaque evaluation phases common in proprietary trading. Our single funding product — <strong>Dhan Instant</strong> — focuses on transparent rules, deterministic decimal-safe risk monitoring, and auditable double-entry financial accounting.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            { title: "Radical Transparency", body: "No fabricated trader counts, no invented payout totals, and explicit sandbox/live separation." },
            { title: "Deterministic Risk", body: "All drawdown limits and floating loss monitoring run strictly server-side with decimal arithmetic." },
            { title: "Security First", body: "Encrypted credentials (AES-256-GCM), signed webhooks, RBAC, and immutable audit trails." },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">{c.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{c.body}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const RULES = [
  { name: "Evaluation Phase", value: "None", detail: "Dhan Instant skips all 1-step and 2-step evaluation phases." },
  { name: "Profit Target", value: "None", detail: "No required profit target to unlock payout eligibility." },
  { name: "Daily Drawdown", value: "3%", detail: "Calculated from max(balance, equity) at 00:00 UTC daily reset." },
  { name: "Maximum Drawdown", value: "4% Static", detail: "Static floor measured from initial account balance." },
  { name: "Max Aggregate Floating Loss", value: "1%", detail: "Sum of open position losses including commissions and swaps." },
  { name: "Profit Split", value: "80% / 20%", detail: "80% trader share, 20% firm share on approved realized payouts." },
  { name: "Payout Limits", value: "1% min / 3% max", detail: "Daily eligibility per request; open positions must be closed." },
  { name: "Leverage", value: "FX 1:50 · Metals/Idx 1:20", detail: "Configurable per product rule version in Admin Panel." },
];

export default function RulesPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Dhan Instant Rule Version v1.0
        </span>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">
          Transparent Trading Rules
        </h1>
        <p className="mt-3 text-slate-600">
          Every rule below is enforced deterministically server-side using decimal arithmetic. Purchased accounts store an immutable rule version snapshot.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {RULES.map((r) => (
            <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{r.name}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-blue-600">{r.value}</p>
              <p className="mt-2 text-sm text-slate-600">{r.detail}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

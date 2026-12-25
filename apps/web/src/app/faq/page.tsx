"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FAQ_ITEMS } from "@/lib/data";

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const filtered = FAQ_ITEMS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase()) ||
      f.category.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">Help & FAQ</h1>
        <div className="relative mt-6">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search trading rules, drawdown, payouts..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div className="mt-8 space-y-4">
          {filtered.map((item) => (
            <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                {item.category}
              </span>
              <h2 className="mt-1 text-base font-bold text-slate-900">{item.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

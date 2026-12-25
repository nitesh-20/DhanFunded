"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { DEMO_EQUITY_SERIES } from "@/lib/data";

export function HeroChartPreview() {
  return (
    <div className="relative rounded-2xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-sky-300">
            Dhan Instant · $10,000 Sandbox Preview
          </p>
          <h3 className="font-mono text-2xl font-bold text-white">$10,315.00</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <TrendingUp className="h-3.5 w-3.5" />
          +$315.00 (+3.15%)
        </span>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={DEMO_EQUITY_SERIES} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="heroEqFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
            <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis domain={[9500, 10450]} stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0B1220",
                borderColor: "rgba(56,189,248,0.3)",
                borderRadius: "10px",
                color: "#F8FAFC",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="equity"
              name="Equity ($)"
              stroke="#38BDF8"
              strokeWidth={2.5}
              fill="url(#heroEqFill)"
            />
            <Area
              type="monotone"
              dataKey="floor"
              name="Max DD Floor ($)"
              stroke="#EF4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
        <div className="rounded-lg bg-white/[0.05] p-2.5">
          <p className="text-slate-400">Daily DD (3%)</p>
          <p className="mt-0.5 font-mono font-semibold text-white">$300 limit</p>
        </div>
        <div className="rounded-lg bg-white/[0.05] p-2.5">
          <p className="text-slate-400">Max DD (4%)</p>
          <p className="mt-0.5 font-mono font-semibold text-white">$400 static</p>
        </div>
        <div className="rounded-lg bg-white/[0.05] p-2.5">
          <p className="text-slate-400">Floating Loss</p>
          <p className="mt-0.5 font-mono font-semibold text-white">$100 max</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          Demonstration Data (Sandbox)
        </span>
        <span className="shrink-0 whitespace-nowrap font-mono text-sky-300">Reset: 00:00 UTC</span>
      </div>
    </div>
  );
}

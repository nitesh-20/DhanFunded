"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function LaunchOfferBanner() {
  return (
    <Link
      href="/launch-offer"
      className="group block w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:brightness-105 sm:text-sm"
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-2">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-200" />
        <span>Launch Special — Get a $2,500 Dhan Instant Account for Only $1.</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
          Claim Offer
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}

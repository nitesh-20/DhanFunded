"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";

const NAV_LINKS = [
  { href: "/#launch-offer", label: "$1 Launch Offer", highlight: true },
  { href: "/instant-funding", label: "Instant Funding" },
  { href: "/rules", label: "Trading Rules" },
  { href: "/payouts", label: "Payouts" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header
      className={
        dark
          ? "sticky top-0 z-50 border-b border-white/10 bg-[#0B1220]/85 backdrop-blur-md"
          : "sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md"
      }
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <DhanFundedLogo variant={dark ? "light" : "dark"} />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.highlight
                  ? dark
                    ? "inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 transition hover:text-sky-300"
                    : "inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                  : dark
                    ? "text-sm font-medium text-slate-300 transition hover:text-white"
                    : "text-sm font-medium text-slate-600 transition hover:text-blue-600"
              }
            >
              {item.highlight && <Sparkles className="h-3.5 w-3.5" />}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/dashboard"
            className={
              dark
                ? "rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                : "rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            }
          >
            Dashboard
          </Link>
          <Link
            href="/login"
            className={
              dark
                ? "rounded-lg border border-white/15 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                : "rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            }
          >
            Login
          </Link>
          <Link
            href="/checkout?tier=tier-2500"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Get Funded
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className={
            dark
              ? "rounded-lg p-2 text-slate-200 md:hidden"
              : "rounded-lg p-2 text-slate-700 md:hidden"
          }
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          className={
            dark
              ? "border-t border-white/10 bg-[#0B1220] px-4 py-4 md:hidden"
              : "border-t border-slate-200 bg-white px-4 py-4 md:hidden"
          }
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={
                  item.highlight
                    ? "inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400"
                    : dark
                      ? "text-sm font-medium text-slate-200"
                      : "text-sm font-medium text-slate-700"
                }
              >
                {item.highlight && <Sparkles className="h-3.5 w-3.5" />}
                {item.label}
              </Link>
            ))}
            <hr className={dark ? "border-white/10" : "border-slate-200"} />
            <Link href="/dashboard" className={dark ? "text-sm text-sky-400" : "text-sm text-blue-600"}>
              Trader Dashboard
            </Link>
            <Link href="/login" className={dark ? "text-sm text-slate-200" : "text-sm text-slate-700"}>
              Login
            </Link>
            <Link
              href="/checkout?tier=tier-2500"
              className="mt-1 rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Get My $1 Account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

import Link from "next/link";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0B1220] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <DhanFundedLogo variant="light" animated={false} />
            <p className="text-sm leading-relaxed text-slate-400">
              Your Skill. Our Capital. Your Freedom. A modern, transparent instant funding platform built for disciplined traders.
            </p>
            <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
              Sandbox Environment — Simulated Data
            </span>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-white">Product</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/#launch-offer" className="text-sky-400 hover:text-sky-300 font-medium">$1 Launch Offer ($2,500)</Link></li>
              <li><Link href="/instant-funding" className="hover:text-white">Dhan Instant</Link></li>
              <li><Link href="/rules" className="hover:text-white">Trading Rules</Link></li>
              <li><Link href="/payouts" className="hover:text-white">Payouts</Link></li>
              <li><Link href="/checkout" className="hover:text-white">Buy Account</Link></li>
              <li><Link href="/affiliate" className="hover:text-white">Affiliate Program</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-white">Platform & Support</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/dashboard" className="hover:text-white">Trader Dashboard</Link></li>
              <li><Link href="/admin" className="hover:text-white">Admin Portal</Link></li>
              <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/status" className="hover:text-white">Platform Status</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-white">Legal</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/legal/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/legal/refund" className="hover:text-white">Refund Policy</Link></li>
              <li><Link href="/legal/risk-disclosure" className="hover:text-white">Risk Disclosure</Link></li>
              <li><Link href="/legal/kyc-aml" className="hover:text-white">KYC & AML Policy</Link></li>
              <li><Link href="/legal/prohibited-practices" className="hover:text-white">Prohibited Practices</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-slate-400">
          <p className="mb-2">
            <strong>Risk & Environment Disclosure:</strong> DhanFunded currently runs in sandbox mode for development and demonstration. Live payments, live MetaTrader 5 Manager API provisioning, and live payouts remain disabled pending commercial approvals, broker licensing, and qualified legal/compliance review. All performance figures displayed in the preview dashboard are simulated demonstration data and do not represent guaranteed profits or live capital allocation.
          </p>
          <p>© {new Date().getFullYear()} DhanFunded. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

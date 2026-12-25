"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";

export default function RegisterPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1220] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <Link href="/" className="inline-flex">
          <DhanFundedLogo variant="dark" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">Create your trader account</h1>
        <p className="mt-1 text-sm text-slate-600">Sandbox registration for Dhan Instant.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/dashboard");
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input required className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input type="email" required className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input type="password" required minLength={8} className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600" />
          </div>
          <label className="flex items-start gap-2 text-xs text-slate-600">
            <input type="checkbox" required className="mt-0.5" />
            <span>
              I agree to the <Link href="/legal/terms" className="text-blue-600 underline">Terms</Link> and <Link href="/legal/risk-disclosure" className="text-blue-600 underline">Risk Disclosure</Link> (sandbox environment).
            </span>
          </label>
          <button className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            Create Sandbox Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

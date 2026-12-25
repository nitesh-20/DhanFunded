"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DhanFundedLogo } from "@/components/brand/DhanFundedLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo.trader@dhanfunded.example.com");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1220] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <Link href="/" className="inline-flex">
          <DhanFundedLogo variant="dark" />
        </Link>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">Sign in to DhanFunded</h1>
        <p className="mt-1 text-sm text-slate-600">Sandbox portal access (HTTP-only session auth in API mode).</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/dashboard");
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              defaultValue="SandboxDemo123!"
              required
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <button className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            Continue to Dashboard
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New here?{" "}
          <Link href="/register" className="font-semibold text-blue-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { postJSON, storeAuth, type AuthResponse } from "../../lib/api";
import { Logo } from "@noloop/ui";

const ALLOWED_ROLES = [
  "INSURER_ADMIN",
  "INSURER_ADJUDICATOR",
  "TPA_ADMIN",
  "TPA_REVIEWER",
];

const ROLE_LABELS: Record<string, string> = {
  INSURER_ADMIN: "Insurer Admin",
  INSURER_ADJUDICATOR: "Reviewing Doctor",
  TPA_ADMIN: "TPA Admin",
  TPA_REVIEWER: "TPA Reviewer",
};

export default function InsurerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await postJSON<AuthResponse>("/auth/login", { email, password });
      if (!ALLOWED_ROLES.includes(data.user.role)) {
        setError(
          "Access restricted. This portal is for Insurers, Reviewing Doctors, and TPA teams only."
        );
        return;
      }
      storeAuth(data);
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      id="insurer-login-root"
      className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-b from-[#F5F3FF] via-[#EDE9FE] to-white relative overflow-hidden font-sans"
    >
      {/* Background decorative blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-gradient-to-r from-violet-300/15 to-indigo-300/15 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-20 right-10 w-48 h-48 bg-indigo-400/10 rounded-full blur-2xl pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo size={44} />
        </div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-md border border-violet-100 rounded-3xl shadow-xl shadow-violet-500/10 p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#1A202C] tracking-tight">
                Insurer & TPA Portal
              </h1>
              <p className="text-xs text-[#718096] font-medium">
                Sign in to your review workspace
              </p>
            </div>
          </div>

          {/* Role hint pills */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {Object.values(ROLE_LABELS).map((label) => (
              <span
                key={label}
                className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 text-[10px] font-bold uppercase tracking-wide"
              >
                {label}
              </span>
            ))}
          </div>

          {/* Error banner */}
          {error && (
            <div
              id="insurer-login-error"
              className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl px-4 py-3 mb-5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form id="insurer-login-form" onSubmit={onSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="insurer-email"
                className="block text-xs font-bold text-[#1A202C] uppercase tracking-wider mb-1.5"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="insurer-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="adjudicator@insurer.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="insurer-password"
                className="block text-xs font-bold text-[#1A202C] uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="insurer-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 transition-all"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              id="insurer-login-submit"
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-60 transition-all shadow-md shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.01]"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in to Review Portal
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="text-center text-[11px] text-[#718096] mt-5 leading-relaxed">
            Credentials are provisioned by your Platform Admin.
            <br />
            Contact{" "}
            <a
              href="mailto:support@noloop.ai"
              className="text-violet-600 font-semibold hover:underline"
            >
              support@noloop.ai
            </a>{" "}
            if you cannot log in.
          </p>
        </div>

        {/* Tagline */}
        <p className="text-center text-xs text-[#718096] mt-6 font-medium">
          NoLoop · Cashless claims in 60 seconds · IRDAI-Aligned
        </p>
      </div>
    </main>
  );
}

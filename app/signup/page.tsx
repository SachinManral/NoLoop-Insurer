"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Logo } from "@noloop/ui";
import { storeAuth } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [insurerName, setInsurerName] = useState("");
  const [email, setEmail] = useState("");
  const [adjudicatorName, setAdjudicatorName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filledSuccess, setFilledSuccess] = useState<string | null>(null);

  const handleMockAutofill = () => {
    setInsurerName("Star Health Insurance");
    setEmail("claims@starhealth.in");
    setAdjudicatorName("Rajesh Kumar (Senior Adjudicator)");
    setPassword("SecureInsurer2026!");
    setFilledSuccess("Insurer details auto-filled");
    setError(null);
    setTimeout(() => setFilledSuccess(null), 2500);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insurerName || !email || !adjudicatorName || !password) {
      setError("Please fill out all required fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await new Promise((res) => setTimeout(res, 500));

      const mockPayload = {
        sub: `usr_ins_reg_${Date.now()}`,
        email,
        name: adjudicatorName,
        role: "INSURER_ADMIN",
        tenantId: `tnt_${insurerName.toLowerCase().replace(/\s+/g, "_")}`,
        iat: Math.floor(Date.now() / 1000),
      };

      const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify(mockPayload)
      )}.mock_jwt_ins_signup_sig`;

      storeAuth({
        token,
        user: {
          id: `usr_${Date.now()}`,
          email,
          name: adjudicatorName,
          role: "INSURER_ADMIN",
          tenantId: `tnt_${insurerName.toLowerCase().replace(/\s+/g, "_")}`,
        },
      });
      router.push("/");
    } catch (err: any) {
      setError(err?.message || "Failed to create insurer desk account.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async (provider: "Google" | "Microsoft") => {
    setLoading(true);
    setError(null);

    try {
      await new Promise((res) => setTimeout(res, 600));

      const providerEmail = `insurer.${provider.toLowerCase()}@starhealth.in`;
      const userName = "Star Health Adjudicator";
      const mockPayload = {
        sub: `usr_signup_${provider.toLowerCase()}_${Date.now()}`,
        email: providerEmail,
        name: userName,
        role: "INSURER_ADMIN",
        provider,
        iat: Math.floor(Date.now() / 1000),
      };

      const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify(mockPayload)
      )}.mock_jwt_${provider.toLowerCase()}_sig`;

      storeAuth({
        token,
        user: {
          id: `usr_${Date.now()}`,
          email: providerEmail,
          name: userName,
          role: "INSURER_ADMIN",
          tenantId: "tnt_star_01",
        },
      });
      router.push("/");
    } catch (err) {
      setError(`Failed to sign up with ${provider}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFA] font-sans text-[#1A202C] selection:bg-[#137075] selection:text-white flex flex-col justify-center items-center py-10 px-4 relative overflow-hidden">
      {/* Background Soft Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[650px] bg-gradient-to-br from-teal-200/20 via-[#137075]/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Main Card Container with Grid gap-0 (45% left / 55% right ratio) */}
      <main className="w-full max-w-5xl mx-auto my-auto relative z-10">
        <div className="grid lg:grid-cols-[45%_55%] gap-0 border border-slate-200/90 rounded-3xl overflow-hidden shadow-2xl bg-white">
          {/* Left Column: Clean Minimal Insurer Signup Card */}
          <div className="p-8 sm:p-10 lg:p-12 space-y-5 flex flex-col justify-center border-r border-slate-100">
            {/* Top Logo & Title */}
            <div className="text-center space-y-3">
              <div className="flex justify-center mb-2">
                <Logo size={42} />
              </div>
              <h1 className="text-2xl font-black text-[#1A202C] tracking-tight">Create Insurer Account</h1>
              <p className="text-xs font-semibold text-slate-500">
                Register an insurance or TPA desk workspace for AI claims adjudication.
              </p>
            </div>

            {/* Single Demo Autofill Pill */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#137075]" />
                <span className="text-xs font-bold text-slate-700">Quick Demo Fill</span>
              </div>
              <button
                type="button"
                onClick={handleMockAutofill}
                className="px-3 py-1 rounded-xl bg-white text-[#137075] font-extrabold text-[11px] border border-teal-300 shadow-2xs hover:bg-teal-50 cursor-pointer transition-all"
              >
                Autofill
              </button>
            </div>

            {filledSuccess && (
              <p className="text-xs text-emerald-600 font-semibold flex items-center justify-center gap-1 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5" /> {filledSuccess}
              </p>
            )}

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Insurer / TPA Name
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={insurerName}
                    onChange={(e) => setInsurerName(e.target.value)}
                    placeholder="e.g. Star Health Insurance"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="claims@starhealth.in"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Adjudicator / Admin Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={adjudicatorName}
                    onChange={(e) => setAdjudicatorName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-bold text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#137075] hover:bg-[#0e5256] text-white font-extrabold text-xs shadow-md shadow-teal-700/20 hover:shadow-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 mt-1"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Create Insurer Desk Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest absolute">
                OR REGISTER WITH
              </span>
            </div>

            {/* Google & Microsoft SSO */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSocialSignup("Google")}
                disabled={loading}
                className="flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-[#1A202C] shadow-2xs hover:border-slate-300 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialSignup("Microsoft")}
                disabled={loading}
                className="flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-extrabold text-[#1A202C] shadow-2xs hover:border-slate-300 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 23 23">
                  <path fill="#f35325" d="M1 1h10v10H1z" />
                  <path fill="#81bc06" d="M12 1h10v10H12z" />
                  <path fill="#05a6f0" d="M1 12h10v10H1z" />
                  <path fill="#ffba08" d="M12 12h10v10H12z" />
                </svg>
                <span>Microsoft</span>
              </button>
            </div>

            <p className="text-center text-xs font-semibold text-slate-500 pt-2 border-t border-slate-100">
              Already have an insurer account?{" "}
              <Link href="/login" className="font-extrabold text-[#137075] hover:underline">
                Sign In here
              </Link>
            </p>
          </div>

          {/* Right Column: Equal-Space Showcase with Ambient Floating Bubbles */}
          <div className="hidden lg:flex flex-col justify-between p-8 sm:p-10 bg-gradient-to-br from-[#F0FDFB] via-[#E6F7F5] to-[#F8FAFC] relative overflow-hidden">
            {/* Soft Ambient Bubbles & Particles matching reference image */}
            <div className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full border border-teal-300/30 bg-gradient-to-tr from-teal-200/20 via-cyan-100/15 to-transparent blur-[2px] pointer-events-none" />
            <div className="absolute top-12 right-8 w-24 h-24 rounded-full border-2 border-teal-300/30 bg-teal-100/20 backdrop-blur-xs pointer-events-none" />
            <div className="absolute top-28 left-6 w-14 h-14 rounded-full border border-cyan-300/40 bg-cyan-100/20 pointer-events-none" />
            <div className="absolute bottom-32 left-10 w-20 h-20 rounded-full border border-teal-200/40 bg-teal-50/30 blur-xs pointer-events-none" />

            {/* Glowing Teal Particles with pulse */}
            <div className="absolute top-20 right-20 w-3 h-3 rounded-full bg-teal-400/80 shadow-[0_0_12px_rgba(45,212,191,0.8)] animate-pulse pointer-events-none" />
            <div className="absolute bottom-28 right-16 w-2.5 h-2.5 rounded-full bg-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.8)] animate-pulse pointer-events-none" />
            <div className="absolute top-1/2 left-8 w-2 h-2 rounded-full bg-teal-300/80 shadow-[0_0_8px_rgba(20,184,166,0.8)] animate-ping duration-1000 pointer-events-none" />
            <div className="absolute top-1/3 right-12 w-2 h-2 rounded-full bg-teal-400/60 shadow-[0_0_6px_rgba(45,212,191,0.6)] pointer-events-none" />

            {/* Top Headline */}
            <div className="text-center space-y-2 pt-2 relative z-10">
              <h2 className="text-xl font-black text-[#1A202C] tracking-tight">
                AI-Powered. Secure. Compliant.
              </h2>
              <p className="text-xs font-semibold text-slate-600 leading-relaxed max-w-xs mx-auto">
                NoLoop brings intelligence and automation to health insurance operations.
              </p>
            </div>

            {/* Center Image (25% Increased Size) */}
            <div className="my-auto py-6 flex justify-center items-center relative z-10 overflow-visible">
              <div className="relative w-full aspect-[16/10] max-w-lg scale-125 transition-transform duration-300 drop-shadow-md">
                <Image
                  src="/signup.png"
                  alt="NoLoop Insurer Portal"
                  fill
                  priority
                  className="object-contain"
                />
              </div>
            </div>

            {/* Right Box Internal Footer matching Reference Image 2 */}
            <div className="pt-4 border-t border-teal-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold relative z-10">
              <div>© {new Date().getFullYear()} NoLoop. All rights reserved.</div>
              <div className="flex items-center gap-4">
                <a href="#privacy" className="hover:text-[#137075] transition-colors">
                  Privacy Policy
                </a>
                <a href="#terms" className="hover:text-[#137075] transition-colors">
                  Terms of Service
                </a>
                <a href="#support" className="hover:text-[#137075] transition-colors">
                  Support
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

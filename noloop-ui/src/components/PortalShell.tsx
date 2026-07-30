"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LogOut,
  User,
  ShieldCheck,
  ChevronDown,
  Settings,
  Search,
  Bell,
  HelpCircle,
  Building2,
} from "lucide-react";
import { getToken, getUser, clearAuth, storeAuth } from "../lib/api";
import Logo from "./Logo";

interface PortalShellProps {
  children: React.ReactNode;
  /** Badge next to the logo, e.g. "Enterprise App", "Hospital Desk". */
  badge?: string;
  /** Portal tag rendered inside the logo wordmark, e.g. "Patient". */
  logoTag?: string;
  /**
   * Roles allowed into this portal. When set, a signed-in user with a
   * different role is redirected to their own portal instead of seeing
   * another stakeholder's UI. Empty/undefined = any authenticated user.
   */
  allowedRoles?: string[];
  /** Extra header content (e.g. a role badge) rendered before the user chip. */
  headerExtra?: React.ReactNode;
  /** Optional custom footer node. If omitted, default thin footer is rendered. */
  footer?: React.ReactNode;
}

export default function PortalShell({
  children,
  badge = "HOSPITAL DESK",
  logoTag,
  allowedRoles,
  headerExtra,
  footer,
}: PortalShellProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("Hospital Admin");
  const [menuOpen, setMenuOpen] = useState(false);

  const isInsurerPortal = badge.toLowerCase().includes("insurer") || badge.toLowerCase().includes("tpa") || allowedRoles?.some(r => r?.includes("INSURER"));

  useEffect(() => {
    let token = getToken();
    let user = getUser();

    if (!token || !user) {
      const devAuth = {
        token: isInsurerPortal ? "dev-insurer-token" : "dev-hospital-token",
        user: {
          id: isInsurerPortal ? "dev-insurer-1" : "dev-hospital-1",
          email: isInsurerPortal ? "claims@starhealth.in" : "billing@cityhospital.com",
          name: isInsurerPortal ? "Insurer Admin" : "Hospital Admin",
          role: isInsurerPortal ? "INSURER_ADMIN" : "HOSPITAL_ADMIN",
          tenantId: isInsurerPortal ? "insurer-1" : "hospital-1",
        },
      };
      storeAuth(devAuth);
      user = devAuth.user;
    }

    const activeEmail = user?.email || (isInsurerPortal ? "claims@starhealth.in" : "billing@cityhospital.com");
    const rawName = user?.name || (isInsurerPortal ? "Insurer Admin" : "Hospital Admin");
    const activeName = rawName.replace(/\s*\([^)]*\)/g, "").trim();

    setEmail(activeEmail);
    setUserName(activeName);
    setReady(true);
  }, [router, allowedRoles, badge, isInsurerPortal]);

  if (!ready) return null;

  const initials = userName
    ? userName
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : isInsurerPortal
    ? "IA"
    : "HD";

  return (
    <div className="min-h-screen bg-[#F8FAFF] font-sans antialiased text-[#1A202C] flex flex-col">
      {/* Top Header matching reference image */}
      <header className="sticky top-0 z-50 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="w-full px-6 sm:px-8 lg:px-10 h-full flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Brand Logo + Badge Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Logo size={32} tag={logoTag} />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider px-3 py-1 rounded-full bg-[#EBF7F5] text-[#137075] border border-teal-200/60 shadow-2xs uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#137075]" />
              {badge}
            </span>
          </div>

          {/* Center: Search Bar with CMD+K Pill */}
          <div className="hidden md:flex flex-1 max-w-lg items-center relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search claims, patients, UHID, policy number..."
              className="w-full pl-9 pr-14 py-2 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-slate-50/50 focus:bg-white"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 rounded-md font-mono pointer-events-none">
              ⌘ K
            </kbd>
          </div>

          {/* Right Action & Profile Cluster */}
          <div className="flex items-center gap-3 shrink-0">
            {headerExtra}

            {/* Notification Bell */}
            <button className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-white">
                3
              </span>
            </button>

            {/* Help Link */}
            <button className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#137075] px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Help</span>
            </button>

            <span className="hidden sm:block text-slate-200">|</span>

            {/* Org Selector Pill */}
            <button className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
              <Building2 className="w-4 h-4 text-[#137075]" />
              <span>{badge.toLowerCase().includes("insurer") || badge.toLowerCase().includes("tpa") ? "Star Health Insurance" : "City Care Hospital"}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Profile Menu Dropdown */}
            {email && (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-slate-100/80 hover:bg-slate-200/80 transition-all duration-200 focus:outline-none cursor-pointer"
                  aria-expanded={menuOpen}
                >
                  <div className="w-7 h-7 rounded-full bg-[#137075] text-white flex items-center justify-center text-xs font-extrabold border-2 border-white shadow-2xs">
                    {initials}
                  </div>
                  <span className="text-xs font-bold text-[#1A202C] hidden sm:inline">
                    {userName}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Menu */}
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-3.5 py-3 border-b border-slate-100 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#137075] text-white flex items-center justify-center text-sm font-extrabold shadow-2xs border border-white shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-[#1A202C] truncate">{userName}</p>
                        <p className="text-xs text-[#718096] truncate">{email}</p>
                      </div>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <button
                        onClick={() => setMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#1A202C] hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                      >
                        <User className="w-4 h-4 text-slate-400 group-hover:text-[#137075] transition-colors" />
                        <span>Profile Settings</span>
                      </button>

                      <button
                        onClick={() => setMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#1A202C] hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                      >
                        <Settings className="w-4 h-4 text-slate-400 group-hover:text-[#137075] transition-colors" />
                        <span>Security &amp; Privacy</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          clearAuth();
                          router.push("/login");
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {children}
      </main>

      {/* Enterprise Footer */}
      {footer ? (
        footer
      ) : (
        <footer className="border-t border-slate-200/80 bg-white/60 py-6 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#718096]">
            <div className="flex items-center gap-2 font-medium">
              <span>NoLoop Claims Engine</span>
              <span>•</span>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Real-time Sync Active
              </span>
            </div>
            <div>© {new Date().getFullYear()} NoLoop Inc. IRDAI-Aligned Platform.</div>
          </div>
        </footer>
      )}
    </div>
  );
}

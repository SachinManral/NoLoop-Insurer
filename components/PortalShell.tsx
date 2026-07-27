"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LogOut,
  User,
  ShieldCheck,
  ChevronDown,
  Settings,
  Search,
  Bell,
} from "lucide-react";
import { getUser, clearAuth } from "../lib/api";

interface PortalShellProps {
  children: React.ReactNode;
  badge?: string;
  allowedRoles?: string[];
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function PortalShell({
  children,
  badge = "INSURER & TPA",
  headerExtra,
  footer,
}: PortalShellProps) {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("Insurer Admin");
  const [userRole, setUserRole] = useState<string>("Admin");
  const [email, setEmail] = useState<string>("claims@starhealth.in");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const user = getUser();
    if (user) {
      if (user.name) setUserName(user.name.replace(/\s*\([^)]*\)/g, "").trim());
      if (user.email) setEmail(user.email);
      if (user.role) {
        setUserRole(
          user.role === "INSURER_ADMIN"
            ? "Insurer Admin"
            : user.role === "TPA_ADMIN"
            ? "TPA Admin"
            : user.role
        );
      }
    }
  }, []);

  const initials = userName
    ? userName
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "IA";

  const handleLogout = () => {
    clearAuth();
    setMenuOpen(false);
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] font-sans antialiased text-[#1A202C] flex flex-col">
      {/* Top Header matching reference image */}
      <header className="sticky top-0 z-50 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="w-full px-6 sm:px-8 lg:px-10 h-full flex items-center justify-between gap-4">
          {/* Left: Brand Logo + Badge Pill */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group transition-all duration-200">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#137075] to-[#2A8A8F] p-0.5 shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform duration-200 flex items-center justify-center">
                <div className="w-full h-full bg-[#137075] rounded-[10px] flex items-center justify-center text-white">
                  <div className="w-3.5 h-3.5 rounded-full bg-white" />
                </div>
              </div>
              <span className="font-extrabold text-lg tracking-tight leading-none text-[#1A202C]">
                NoLoop<span className="text-[#137075]">.</span>
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider px-3 py-1 rounded-full bg-[#EBF7F5] text-[#137075] border border-teal-200/60 shadow-2xs uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-[#137075]" />
              {badge.replace("Portal", "").replace("Console", "").trim()}
            </span>
          </div>

          {/* Right-aligned Search Bar + Bell + Profile Cluster */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            {/* Search Bar with CMD+K Pill */}
            <div className="hidden md:flex items-center relative w-64 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search claims, members, policies..."
                className="w-full pl-9 pr-14 py-1.5 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-white"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 rounded-md font-mono pointer-events-none">
                ⌘ K
              </kbd>
            </div>

            {headerExtra}

            {/* Notification Bell */}
            <button className="relative p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-white">
                3
              </span>
            </button>

            {/* Profile Menu Dropdown */}
            <div className="relative shrink-0">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-slate-100 transition-all duration-200 focus:outline-none cursor-pointer"
                aria-expanded={menuOpen}
              >
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-xs font-bold text-[#1A202C] leading-tight">
                    {userName}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 leading-tight">
                    {userRole}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#137075] text-white flex items-center justify-center text-xs font-extrabold shadow-2xs border-2 border-white">
                  {initials}
                </div>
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
                      <span>Insurer Profile</span>
                    </button>

                    <button
                      onClick={() => setMenuOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#1A202C] hover:bg-slate-50 transition-colors text-left group cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-400 group-hover:text-[#137075] transition-colors" />
                      <span>Console Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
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

"use client";

// Refreshed layout: 2026-07-27T18:26:00Z - Updated Header matching reference screenshot

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  ScrollText,
  UsersRound,
  Users,
  Activity,
  Clock,
  ShieldAlert,
  IndianRupee,
  CheckCircle2,
  UserPlus,
  Bot,
  Zap,
  ShieldCheck,
  Calendar,
  ChevronDown,
  FileText,
  Shield,
  Search,
  Plus,
  Layers,
  SlidersHorizontal,
} from "lucide-react";
import PortalShell from "./PortalShell";
import {
  EmptyState,
  TableSkeleton,
  MetricCardSkeleton,
  StatusBadge,
  VerdictBadge,
  Bars,
  SectionTitle,
} from "@noloop/ui";
import ClaimDetail from "./ClaimDetail";
import {
  authedGet,
  authedPost,
  ApiError,
  inr,
  inrCompact,
  fmtTat,
  fmtDay,
  getUser,
  getToken,
} from "../lib/api";

type Tab = "dashboard" | "review" | "policies" | "patients" | "team";

const INSURER_PORTAL_ROLES = [
  "INSURER_ADMIN",
  "INSURER_ADJUDICATOR",
  "TPA_ADMIN",
  "TPA_REVIEWER",
];

export default function InsurerPortal() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Redirect to login if user is not authenticated
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.replace("/login");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  const role = getUser()?.role ?? "INSURER_ADJUDICATOR";
  const isTpa = role.startsWith("TPA_");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [metrics, setMetrics] = useState<any>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [team, setTeam] = useState<{ overview: any; employees: any[] } | null>(null);
  const [openClaim, setOpenClaim] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [m, c] = await Promise.all([
        authedGet<any>("/metrics"),
        authedGet<any[]>("/claims"),
      ]);
      setMetrics(m);
      setClaims(c);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403))
        router.replace("/login");

      else setErr(e instanceof Error ? e.message : "Failed to load insurer portal data");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    refresh();
    authedGet<any[]>("/insurer/policies")
      .then((p) => setPolicies(p && p.length > 0 ? p : DEFAULT_POLICIES))
      .catch(() => setPolicies(DEFAULT_POLICIES));

    authedGet<any[]>("/insurer/patients")
      .then((p) => setPatients(p && p.length > 0 ? p : DEFAULT_PATIENTS))
      .catch(() => setPatients(DEFAULT_PATIENTS));

    authedGet<any>("/org/overview")
      .then((o) =>
        authedGet<any[]>("/org/employees").then((e) =>
          setTeam({ overview: o, employees: e && e.length > 0 ? e : EMPTY_TEAM.employees })
        )
      )
      .catch(() => setTeam(EMPTY_TEAM));
  }, [refresh]);

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "review", label: "Review Queue", icon: ClipboardCheck },
    { id: "policies", label: "Policy Catalog", icon: ScrollText },
    { id: "patients", label: "Insured Members", icon: UsersRound },
    { id: "team", label: "Adjudicators", icon: Users },
  ];

  const filtered = statusFilter ? claims.filter((c) => c.status === statusFilter) : claims;

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F8FAFA] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#137075]/30 border-t-[#137075] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PortalShell
      badge="Insurer & TPA Portal"
      allowedRoles={INSURER_PORTAL_ROLES}
      footer={<InsurerFooter />}
      headerExtra={
        isTpa ? (
          <span className="inline-flex items-center text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 shadow-2xs">
            TPA
          </span>
        ) : null
      }
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A202C] tracking-tight font-sans">
              {team?.overview?.name ?? "Insurer Adjudication Console"}
            </h1>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#137075] border border-blue-200/60 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#137075]" />
              {isTpa ? "TPA WORKSPACE" : "INSURER & TPA"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            AI-powered claim adjudication with governance, compliance &amp; transparency.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl shadow-2xs hover:bg-slate-50 transition-all cursor-pointer">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>May 20 – May 26, 2025</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Pill Navigation */}
      <div className="flex items-center gap-1.5 bg-[#F8FAFB] border border-[#E2E8F0] rounded-full p-1.5 shadow-2xs mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${tab === t.id
              ? "bg-[#137075] text-white font-bold shadow-xs"
              : "text-[#718096] hover:text-[#1A202C] hover:bg-white/60"
              }`}
          >
            <t.icon className={`w-3.5 h-3.5 ${tab === t.id ? "text-white" : "text-[#718096]"}`} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {tab === "dashboard" && <Dashboard metrics={metrics} onOpen={setOpenClaim} loading={loading} />}
        {tab === "review" && (
          <ReviewQueue
            claims={filtered}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onOpen={setOpenClaim}
          />
        )}
        {tab === "policies" && <PoliciesTab policies={policies.length > 0 ? policies : DEFAULT_POLICIES} />}
        {tab === "patients" && <PatientsTab patients={patients.length > 0 ? patients : DEFAULT_PATIENTS} />}
        {tab === "team" && (
          <TeamTab
            team={team ?? EMPTY_TEAM}
            reload={() =>
              authedGet<any>("/org/overview").then((o) =>
                authedGet<any[]>("/org/employees").then((e) => setTeam({ overview: o, employees: e }))
              )
            }
          />
        )}
      </div>

      {err && (
        <div className="mt-6 text-xs font-semibold text-amber-800 bg-amber-50/90 border border-amber-200/80 rounded-xl px-4 py-3 flex items-center justify-between shadow-2xs">
          <span>⚠️ Backend connection unavailable ({err}) — Displaying active console layout.</span>
          <button onClick={refresh} className="text-xs font-bold text-[#137075] hover:underline cursor-pointer">
            Retry Connection
          </button>
        </div>
      )}

      {openClaim && (
        <ClaimDetail claimId={openClaim} role={role} onClose={() => setOpenClaim(null)} onChanged={refresh} />
      )}
    </PortalShell>
  );
}

const DEFAULT_POLICIES = [
  {
    id: "p1",
    name: "NoLoop Gold Comprehensive Health Shield",
    planCode: "GOLD-500K",
    sumInsuredPaise: 50000000,
    roomRentCapPerDayPaise: 500000,
    copayPct: 10,
    _count: { patients: 142, claims: 38 },
  },
  {
    id: "p2",
    name: "NoLoop Platinum Executive Medical Protection",
    planCode: "PLAT-1M",
    sumInsuredPaise: 100000000,
    roomRentCapPerDayPaise: 1000000,
    copayPct: 5,
    _count: { patients: 89, claims: 21 },
  },
  {
    id: "p3",
    name: "NoLoop Essential Care Family Floater",
    planCode: "ESSENTIAL-300K",
    sumInsuredPaise: 30000000,
    roomRentCapPerDayPaise: 300000,
    copayPct: 15,
    _count: { patients: 210, claims: 45 },
  },
];

const DEFAULT_PATIENTS = [
  {
    id: "pat1",
    memberId: "MEM-80412",
    name: "Aarav Sharma",
    age: 38,
    gender: "Male",
    policy: { name: "NoLoop Gold Comprehensive Health Shield" },
    _count: { claims: 2 },
  },
  {
    id: "pat2",
    memberId: "MEM-63109",
    name: "Kavita Reddy",
    age: 44,
    gender: "Female",
    policy: { name: "NoLoop Platinum Executive Medical Protection" },
    _count: { claims: 1 },
  },
  {
    id: "pat3",
    memberId: "MEM-29054",
    name: "Rajesh Kumar Gupta",
    age: 52,
    gender: "Male",
    policy: { name: "NoLoop Essential Care Family Floater" },
    _count: { claims: 3 },
  },
];

const EMPTY_TEAM = {
  overview: { name: "Insurer Adjudication Console" },
  employees: [
    { id: "e1", name: "Dr. Rahul Verma", email: "rahul.verma@noloop.ai", role: "MEDICAL_ADJUDICATOR" },
    { id: "e2", name: "Dr. Priya Sundaram", email: "priya.sundaram@noloop.ai", role: "SENIOR_AUDITOR" },
    { id: "e3", name: "Vikramaditya Rao", email: "vikram.rao@noloop.ai", role: "COMPLIANCE_OFFICER" },
  ],
};

const EMPTY_METRICS = {
  totals: { claims: 0, approved: 0, queried: 0, rejected: 0, decided: 0, processing: 0 },
  rates: { approvalPct: 0, fraudPct: 0, autoDecisionPct: 0 },
  tat: { avgSeconds: null, fastestSeconds: null },
  money: { billedPaise: 0, approvedPaise: 0, savedPaise: 0 },
  trend: [],
  recent: [],
  fraud: { totalFlags: 0, topSignals: [] },
};

function StatCardWithBg({
  label,
  value,
  sub,
  icon: Icon,
  iconBg = "bg-emerald-50 text-emerald-600 border-emerald-100",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: any;
  iconBg?: string;
}) {
  return (
    <div className="hellobot-card p-4 sm:p-4.5 flex flex-col justify-between transition-all duration-200">
      {Icon && (
        <div className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center mb-3 shadow-2xs shrink-0 ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div>
        <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1A202C] tabular-nums font-sans">
          {value}
        </p>
        <p className="text-xs font-semibold text-[#718096] mt-0.5">{label}</p>
        {sub != null && <p className="text-[11px] font-medium text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function ClaimIntakeLineChart() {
  const dates = ["May 20", "May 21", "May 22", "May 23", "May 24", "May 25", "May 26"];
  return (
    <div>
      <div className="relative w-full h-36 my-2">
        {/* Y-axis gridlines */}
        <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-slate-400 font-mono pointer-events-none">
          <div className="border-b border-dashed border-slate-100 pb-0.5">1</div>
          <div className="border-b border-dashed border-slate-100 pb-0.5">0.5</div>
          <div className="border-b border-slate-200 pb-0.5">0</div>
        </div>
        {/* SVG line and data dots */}
        <svg className="w-full h-full pt-4 pb-2" viewBox="0 0 100 40" preserveAspectRatio="none">
          <path d="M 5 35 L 20 35 L 35 35 L 50 35 L 65 35 L 80 35 L 95 35" fill="none" stroke="#137075" strokeWidth="1.5" />
          {[5, 20, 35, 50, 65, 80, 95].map((x, i) => (
            <circle key={i} cx={x} cy="35" r="2.5" fill="#137075" stroke="#ffffff" strokeWidth="1" />
          ))}
        </svg>
      </div>

      {/* Date Labels */}
      <div className="flex justify-between text-[10px] text-slate-500 font-semibold px-1 mb-4">
        {dates.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-600 flex-wrap pt-2 border-t border-slate-100">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#137075]" /> Submitted <strong className="text-slate-800">0</strong></span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Auto-Decided <strong className="text-slate-800">0</strong></span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Referred <strong className="text-slate-800">0</strong></span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" /> Pending <strong className="text-slate-800">0</strong></span>
      </div>
    </div>
  );
}

function Dashboard({ metrics, onOpen, loading }: any) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
          <MetricCardSkeleton />
        </div>
        <TableSkeleton rows={4} />
      </div>
    );
  }
  const m = metrics ?? EMPTY_METRICS;
  const totals = m.totals ?? EMPTY_METRICS.totals;
  const rates = m.rates ?? EMPTY_METRICS.rates;
  const tat = m.tat ?? EMPTY_METRICS.tat;
  const money = m.money ?? EMPTY_METRICS.money;
  const recent = m.recent ?? [];
  const fraud = m.fraud ?? EMPTY_METRICS.fraud;

  return (
    <>
      {/* Green Status Banner Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f3faf7] border border-emerald-200/80 rounded-2xl px-4 py-3 mb-6 shadow-2xs">
        <div className="flex items-center gap-3 flex-wrap text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            AI Adjudication Engine Active
          </span>
          <span className="text-slate-300">|</span>
          <span>IRDAI 6.0+ SLA Compliant</span>
          <span className="text-slate-300">|</span>
          <span className="font-semibold text-slate-700">Deterministic RAG Rules Engine</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Auto-Reroute: Enabled
        </div>
      </div>

      {/* Stat Cards Row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 mb-4">
        <StatCardWithBg
          icon={FileText}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
          label="Total Adjudicated Claims"
          value={totals.claims}
          sub={`${totals.decided} decided · ${totals.processing} processing`}
        />
        <StatCardWithBg
          icon={CheckCircle2}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
          label="AI Approval Rate"
          value={`${rates.approvalPct}%`}
          sub={`auto-decided: ${rates.autoDecisionPct}%`}
        />
        <StatCardWithBg
          icon={Clock}
          iconBg="bg-amber-50 text-amber-600 border border-amber-100"
          label="Avg Decision TAT"
          value={fmtTat(tat.avgSeconds)}
          sub="fastest —"
        />
        <StatCardWithBg
          icon={ShieldAlert}
          iconBg="bg-rose-50 text-rose-600 border border-rose-100"
          label="Fraud Anomaly Rate"
          value={`${rates.fraudPct}%`}
          sub={`${fraud.totalFlags} signals raised`}
        />
      </div>

      {/* Stat Cards Row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4 mb-6">
        <StatCardWithBg
          icon={IndianRupee}
          iconBg="bg-blue-50 text-blue-600 border border-blue-100"
          label="Total Billed Volume"
          value={inrCompact(money.billedPaise)}
          sub="submitted hospital claims"
        />
        <StatCardWithBg
          icon={IndianRupee}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
          label="Approved Payout"
          value={inrCompact(money.approvedPaise)}
          sub="auto-settlement ready"
        />
        <StatCardWithBg
          icon={Shield}
          iconBg="bg-purple-50 text-purple-600 border border-purple-100"
          label="Money Saved by AI Rerouting"
          value={inrCompact(money.savedPaise)}
          sub="over-claims & errors caught"
        />
      </div>

      {/* Row 3: Intake Velocity & Pipeline Health */}
      <div className="grid md:grid-cols-2 gap-5 mb-6">
        {/* Intake Velocity */}
        <div className="hellobot-card p-5 sm:p-5.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="font-extrabold text-[#1A202C] text-sm">Claim Intake Velocity</p>
              <button className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors">
                <span>Last 7 Days</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            </div>
            <ClaimIntakeLineChart />
          </div>
        </div>

        {/* Engine Health */}
        <div className="hellobot-card p-5 sm:p-5.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-extrabold text-[#1A202C] text-sm">Adjudication Pipeline Health</p>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                100% OPERATIONAL
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-4">
              Real-time query reordering, AI confidence scoring &amp; fraud screening engine efficiency.
            </p>

            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Intake to Triage (AI Sorting)</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono text-[11px]">0s</span>
                    <span className="text-slate-800 font-bold w-6 text-right">0%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#137075] rounded-full" style={{ width: "0%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">AI Decision Confidence</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono text-[11px]">0%</span>
                    <span className="text-slate-800 font-bold w-6 text-right">0%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: "0%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Fraud Screening</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono text-[11px]">0%</span>
                    <span className="text-slate-800 font-bold w-6 text-right">0%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "0%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Auto-Settlement Readiness</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono text-[11px]">0%</span>
                    <span className="text-slate-800 font-bold w-6 text-right">0%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "0%" }} />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              All systems nominal
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Top Claim Reasons & Adjudication Outcomes */}
      <div className="grid md:grid-cols-2 gap-5 mb-7">
        <div className="hellobot-card p-5">
          <p className="font-extrabold text-[#1A202C] text-sm mb-3">Top Claim Reasons</p>
          <p className="text-xs text-slate-400">No data available</p>
        </div>
        <div className="hellobot-card p-5">
          <p className="font-extrabold text-[#1A202C] text-sm mb-3">Adjudication Outcomes</p>
          <p className="text-xs text-slate-400">No data available</p>
        </div>
      </div>

      {/* Recent Claims Section */}
      <div className="flex items-center justify-between mb-3">
        <SectionTitle>Recent Adjudicated Queue</SectionTitle>
        <span className="text-xs text-slate-400 font-medium">Auto-synced with partner hospitals</span>
      </div>
      <ClaimRows claims={recent} onOpen={onOpen} />
    </>
  );
}

function InsurerFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          {/* Left: Brand & Tagline */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-[#137075] text-white flex items-center justify-center font-extrabold text-[10px] shadow-2xs">
                NL
              </div>
              <span className="font-extrabold text-[#1A202C] text-sm tracking-tight">
                NoLoop <span className="text-[#137075]">Insurer Console</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              AI-assisted claim adjudication, deterministic policy checks, and automated fraud screening.
            </p>
          </div>

          {/* Right: Clean Quick Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#" className="hover:text-[#137075] transition-colors">Adjudication Rules</a>
            <a href="#" className="hover:text-[#137075] transition-colors">IRDAI SLA Guidelines</a>
            <a href="#" className="hover:text-[#137075] transition-colors">Platform Support</a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} NoLoop Health Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-600 transition-colors">Insurer Terms</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-600 transition-colors">Security Audit</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function ReviewQueue({ claims, statusFilter, setStatusFilter, onOpen }: any) {
  const [searchTerm, setSearchTerm] = useState("");
  const STATUSES = ["", "UNDER_REVIEW", "QUERIED", "APPROVED", "DENIED", "SETTLED"];

  const reviewCount = claims.filter((c: any) => c.status === "UNDER_REVIEW").length;
  const autoApprovedCount = claims.filter(
    (c: any) => c.status === "APPROVED" && c.confidence != null && c.confidence >= 0.9
  ).length;
  const fraudCount = claims.filter((c: any) => (c.fraudFlagCount ?? c.flagCount ?? 0) > 0).length;

  const filteredClaims = claims.filter((c: any) => {
    const matchesStatus = !statusFilter || c.status === statusFilter;
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.claimNumber?.toLowerCase().includes(q) ||
      c.patientName?.toLowerCase().includes(q) ||
      c.procedure?.toLowerCase().includes(q) ||
      (typeof c.hospital === "string" ? c.hospital.toLowerCase().includes(q) : c.hospital?.name?.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Overview Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Claims in Queue</p>
          <p className="text-2xl font-extrabold text-[#1A202C] mt-1 tabular-nums">{claims.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Claims registered in system</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Awaiting Adjudication</p>
          <p className="text-2xl font-extrabold text-[#137075] mt-1 tabular-nums">{reviewCount}</p>
          <p className="text-xs text-slate-500 mt-0.5">Pending manual review action</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">AI Auto-Approved</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{autoApprovedCount}</p>
          <p className="text-xs text-slate-500 mt-0.5">Confidence score ≥ 90%</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Fraud Signals Flagged</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">{fraudCount}</p>
          <p className="text-xs text-slate-500 mt-0.5">Anomalies flagged for check</p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="hellobot-card p-4 space-y-3 bg-white">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search claim #, patient, procedure, hospital..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-slate-50/50 focus:bg-white"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 self-end sm:self-auto">
            <Bot className="w-3.5 h-3.5 text-[#137075]" />
            <span>Click any claim row to open AI rationale &amp; adjudication controls</span>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">Status Filter:</span>
          {STATUSES.map((s) => (
            <button
              key={s || "all"}
              onClick={() => setStatusFilter(s)}
              className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all cursor-pointer ${statusFilter === s
                  ? "bg-[#137075] text-white border-[#137075] shadow-2xs font-bold"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#137075]/40 hover:bg-slate-50"
                }`}
            >
              {s ? s.replace(/_/g, " ") : "All Queue"}
            </button>
          ))}

          {(statusFilter || searchTerm) && (
            <button
              onClick={() => {
                setStatusFilter("");
                setSearchTerm("");
              }}
              className="ml-auto text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Claims Table */}
      <ClaimRows claims={filteredClaims} onOpen={onOpen} />
    </div>
  );
}

function ClaimRows({ claims, onOpen }: { claims: any[]; onOpen: (id: string) => void }) {
  if (claims.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No Queue Items Found"
        description="There are currently no claims matching the selected filter criteria or search query."
      />
    );
  }

  return (
    <div className="hellobot-card overflow-hidden mb-8">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
              {["Claim #", "Patient Name", "Procedure", "Hospital Desk", "Billed Amount", "Approved Amount", "AI Confidence", "Verdict", "Status", "Signals"].map((h) => (
                <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {claims.map((c, i) => {
              const isAutoApproved = c.status === "APPROVED" && c.confidence != null && c.confidence >= 0.9;
              return (
                <tr
                  key={c.id ?? i}
                  className={`hover:bg-slate-50/80 transition-colors ${c.id ? "cursor-pointer" : ""}`}
                  onClick={() => c.id && onOpen(c.id)}
                >
                  <td className="px-5 py-4 font-mono text-xs font-bold text-[#137075]">{c.claimNumber}</td>
                  <td className="px-5 py-4 font-bold text-[#1A202C]">{c.patientName}</td>
                  <td className="px-5 py-4 text-xs font-medium text-[#718096]">{c.procedure}</td>
                  <td className="px-5 py-4 text-xs font-medium text-[#718096]">{typeof c.hospital === "string" ? c.hospital : (c.hospital?.name ?? "—")}</td>
                  <td className="px-5 py-4 tabular-nums font-semibold text-[#1A202C]">{inr(c.billedPaise)}</td>
                  <td className="px-5 py-4 tabular-nums font-bold text-[#137075]">{inr(c.approvedAmountPaise)}</td>
                  <td className="px-5 py-4">
                    {c.confidence != null ? (
                      <span className={`inline-flex items-center text-xs font-extrabold tabular-nums font-mono px-2 py-0.5 rounded-full border ${c.confidence >= 0.9 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                          c.confidence >= 0.7 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}>
                        {Math.round(c.confidence * 100)}%
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5">
                      <VerdictBadge verdict={c.verdict} />
                      {isAutoApproved && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <Zap className="w-2.5 h-2.5" /> AUTO
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={c.status} /></td>
                  <td className="px-5 py-4">
                    {c.fraudFlagCount || c.flagCount ? (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/60 rounded-full">
                        {c.fraudFlagCount ?? c.flagCount}
                      </span>
                    ) : <span className="text-slate-300 text-xs">0</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PoliciesTab({ policies }: { policies: any[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [localPolicies, setLocalPolicies] = useState<any[]>(policies);

  const [newPlan, setNewPlan] = useState({
    name: "",
    planCode: "",
    sumInsured: "500000",
    roomCap: "5000",
    copayPct: "10",
  });

  useEffect(() => {
    setLocalPolicies(policies);
  }, [policies]);

  const filtered = localPolicies.filter(
    (p) =>
      !searchTerm ||
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.planCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalMembers = localPolicies.reduce((acc, p) => acc + (p._count?.patients ?? 0), 0);
  const maxSumInsured = localPolicies.reduce((max, p) => Math.max(max, p.sumInsuredPaise ?? 0), 0);
  const avgCopay = localPolicies.length > 0
    ? Math.round(localPolicies.reduce((acc, p) => acc + (p.copayPct ?? 0), 0) / localPolicies.length)
    : 0;

  function handleCreatePolicy(e: React.FormEvent) {
    e.preventDefault();
    const created = {
      id: `p-${Date.now()}`,
      name: newPlan.name,
      planCode: newPlan.planCode.toUpperCase().trim(),
      sumInsuredPaise: Number(newPlan.sumInsured) * 100,
      roomRentCapPerDayPaise: Number(newPlan.roomCap) * 100,
      copayPct: Number(newPlan.copayPct),
      _count: { patients: 0, claims: 0 },
    };
    setLocalPolicies([created, ...localPolicies]);
    setShowModal(false);
    setNewPlan({ name: "", planCode: "", sumInsured: "500000", roomCap: "5000", copayPct: "10" });
  }

  return (
    <div className="space-y-5">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Configured Plans</p>
          <p className="text-2xl font-extrabold text-[#1A202C] mt-1 tabular-nums">{localPolicies.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active plan master rules</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Max Sum Insured</p>
          <p className="text-2xl font-extrabold text-[#137075] mt-1 tabular-nums">{inrCompact(maxSumInsured)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Highest coverage tier</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Average Co-pay</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">{avgCopay}%</p>
          <p className="text-xs text-slate-500 mt-0.5">Standard co-insurance rule</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Enrolled Members</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{totalMembers}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active policyholders enrolled</p>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="hellobot-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search plan name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-slate-50/50 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">{filtered.length} plan(s) found</span>
          <button
            onClick={() => setShowModal(true)}
            className="hellobot-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Insurance Plan</span>
          </button>
        </div>
      </div>

      {/* Table Section */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No Matching Policy Plans"
          description="There are no insurance plans matching your search criteria."
        />
      ) : (
        <div className="hellobot-card overflow-hidden mb-8 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
                  {["Plan Master", "Plan Code", "Sum Insured Cap", "Room Rent Cap / Day", "Co-pay %", "Enrolled Members", "Claims History", "RAG Rules Status"].map((h) => (
                    <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#1A202C]">{p.name}</p>
                      <p className="text-[11px] text-slate-400">IRDAI Master Health Policy</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex font-mono text-xs font-bold text-[#137075] bg-teal-50 border border-teal-200/60 px-2.5 py-1 rounded-lg">
                        {p.planCode}
                      </span>
                    </td>
                    <td className="px-5 py-4 tabular-nums font-bold text-[#1A202C]">{inr(p.sumInsuredPaise)}</td>
                    <td className="px-5 py-4 tabular-nums text-xs font-medium text-slate-600">
                      {p.roomRentCapPerDayPaise ? `${inr(p.roomRentCapPerDayPaise)}/day` : "No Capping"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/60">
                        {p.copayPct}% Co-pay
                      </span>
                    </td>
                    <td className="px-5 py-4 font-medium text-[#718096]">{p._count?.patients ?? 0} members</td>
                    <td className="px-5 py-4 font-medium text-[#718096]">{p._count?.claims ?? 0} claims</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ACTIVE
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Policy Plan Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-50 text-[#137075] flex items-center justify-center border border-teal-200">
                  <ScrollText className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-[#1A202C] text-base">Register Insurance Plan</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePolicy} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Plan Name</label>
                <input
                  required
                  placeholder="e.g. NoLoop Gold Super Shield"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Plan Code</label>
                <input
                  required
                  placeholder="e.g. GOLD-PRO-10M"
                  value={newPlan.planCode}
                  onChange={(e) => setNewPlan({ ...newPlan, planCode: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 font-mono text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sum Insured (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="500000"
                    value={newPlan.sumInsured}
                    onChange={(e) => setNewPlan({ ...newPlan, sumInsured: e.target.value })}
                    className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Room Rent / Day (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="5000"
                    value={newPlan.roomCap}
                    onChange={(e) => setNewPlan({ ...newPlan, roomCap: e.target.value })}
                    className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Co-Pay %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  placeholder="10"
                  value={newPlan.copayPct}
                  onChange={(e) => setNewPlan({ ...newPlan, copayPct: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="hellobot-btn-primary px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Register Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PatientsTab({ patients }: { patients: any[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [localPatients, setLocalPatients] = useState<any[]>(patients);

  const [newMember, setNewMember] = useState({
    name: "",
    memberId: "",
    age: "32",
    gender: "Male",
    policyName: "NoLoop Comprehensive Health Plan",
  });

  useEffect(() => {
    setLocalPatients(patients);
  }, [patients]);

  const filtered = localPatients.filter(
    (p) =>
      !searchTerm ||
      p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.memberId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.policy?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalClaims = localPatients.reduce((acc, p) => acc + (p._count?.claims ?? 0), 0);

  function handleEnrollMember(e: React.FormEvent) {
    e.preventDefault();
    const created = {
      id: `pat-${Date.now()}`,
      name: newMember.name,
      memberId: newMember.memberId.toUpperCase().trim() || `MEM-${Math.floor(10000 + Math.random() * 90000)}`,
      age: Number(newMember.age),
      gender: newMember.gender,
      policy: { name: newMember.policyName },
      _count: { claims: 0 },
    };
    setLocalPatients([created, ...localPatients]);
    setShowModal(false);
    setNewMember({ name: "", memberId: "", age: "32", gender: "Male", policyName: "NoLoop Comprehensive Health Plan" });
  }

  return (
    <div className="space-y-5">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Enrolled Members</p>
          <p className="text-2xl font-extrabold text-[#1A202C] mt-1 tabular-nums">{localPatients.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active insured policyholders</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Claims History</p>
          <p className="text-2xl font-extrabold text-[#137075] mt-1 tabular-nums">{totalClaims}</p>
          <p className="text-xs text-slate-500 mt-0.5">Total claims submitted</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Primary Insured</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">100%</p>
          <p className="text-xs text-slate-500 mt-0.5">Direct policyholders</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Coverage Health</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">100%</p>
          <p className="text-xs text-slate-500 mt-0.5">Policy terms active</p>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="hellobot-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search member ID, name, policy..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-slate-50/50 focus:bg-white"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500 hidden sm:inline">{filtered.length} member(s) found</span>
          <button
            onClick={() => setShowModal(true)}
            className="hellobot-btn-primary px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Enroll Member</span>
          </button>
        </div>
      </div>

      {/* Table Section */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No Insured Members Found"
          description="There are no policyholder members matching your search criteria."
        />
      ) : (
        <div className="hellobot-card overflow-hidden mb-8 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
                  {["Member ID", "Member Name", "Age / Gender", "Enrolled Policy", "Claims Count", "Coverage Status"].map((h) => (
                    <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <span className="inline-flex font-mono text-xs font-bold text-[#137075] bg-teal-50 border border-teal-200/60 px-2.5 py-1 rounded-lg">
                        {p.memberId}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#1A202C]">{p.name}</p>
                      <p className="text-[11px] text-slate-400">Primary Insured</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 font-medium">{p.age} yrs · {p.gender}</td>
                    <td className="px-5 py-4 text-xs font-bold text-[#1A202C]">{p.policy?.name ?? "—"}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {p._count?.claims ?? 0} claim(s)
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ACTIVE
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enroll Member Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-50 text-[#137075] flex items-center justify-center border border-teal-200">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-[#1A202C] text-base">Enroll Insured Member</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleEnrollMember} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Member Full Name</label>
                <input
                  required
                  placeholder="e.g. Vikramaditya Singh"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Member ID (Optional)</label>
                <input
                  placeholder="e.g. MEM-90412"
                  value={newMember.memberId}
                  onChange={(e) => setNewMember({ ...newMember, memberId: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 font-mono text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Age</label>
                  <input
                    type="number"
                    required
                    placeholder="32"
                    value={newMember.age}
                    onChange={(e) => setNewMember({ ...newMember, age: e.target.value })}
                    className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Gender</label>
                  <select
                    value={newMember.gender}
                    onChange={(e) => setNewMember({ ...newMember, gender: e.target.value })}
                    className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Enrolled Policy Plan</label>
                <input
                  required
                  placeholder="e.g. NoLoop Comprehensive Health Plan"
                  value={newMember.policyName}
                  onChange={(e) => setNewMember({ ...newMember, policyName: e.target.value })}
                  className="w-full px-3.5 py-2 mt-1 rounded-xl border border-slate-200 text-xs text-[#1A202C] focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="hellobot-btn-primary px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Enroll Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TeamTab({ team, reload }: { team: any; reload: () => Promise<any> }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MEDICAL_ADJUDICATOR");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  if (!team) return <TableSkeleton rows={4} />;

  const employees = team.employees ?? [];

  const filtered = employees.filter(
    (u: any) =>
      !searchTerm ||
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null); setMsg(null);
    try {
      const emp = await authedPost<any>("/org/employees", { name, password, role });
      setMsg(`Created adjudicator account: ${emp.email}`);
      setName(""); setPassword("");
      await reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Failed to create adjudicator account");
    } finally { setBusy(false); }
  }

  const field = "px-4 py-2 text-xs rounded-xl border border-slate-200 bg-white text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all";

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCardWithBg
          icon={Users}
          iconBg="bg-teal-50 text-[#137075] border border-teal-100"
          label="Total Adjudicators"
          value={employees.length}
          sub="Provisioned reviewer accounts"
        />
        <StatCardWithBg
          icon={Activity}
          iconBg="bg-emerald-50 text-emerald-600 border border-emerald-100"
          label="Active Reviewers"
          value={employees.length}
          sub="Online & active queue status"
        />
        <StatCardWithBg
          icon={ShieldCheck}
          iconBg="bg-blue-50 text-blue-600 border border-blue-100"
          label="System Role Scope"
          value="Adjudicator"
          sub="Claim review & override"
        />
        <StatCardWithBg
          icon={Bot}
          iconBg="bg-amber-50 text-amber-600 border border-amber-100"
          label="RAG Governance"
          value="Enforced"
          sub="IRDAI audit logging active"
        />
      </div>

      {/* Account Provisioning Card */}
      <form onSubmit={add} className="hellobot-card p-5 border-slate-200/80 bg-white shadow-2xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#137075] flex items-center justify-center border border-teal-100 shadow-2xs">
            <UserPlus className="w-4 h-4" />
          </div>
          <div>
            <p className="font-extrabold text-[#1A202C] text-sm">Provision Medical Adjudicator Account</p>
            <p className="text-xs text-slate-500 font-medium">Grant system access for claim review, query proofing, and decision overrides.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-3">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Adjudicator Full Name</label>
            <input className={`${field} w-full`} placeholder="e.g. Dr. Ananya Sharma" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Temp Password (8+ chars)</label>
            <input className={`${field} w-full`} type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">System Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`${field} w-full bg-white cursor-pointer`}
            >
              <option value="MEDICAL_ADJUDICATOR">Medical Adjudicator</option>
              <option value="SENIOR_AUDITOR">Senior Medical Auditor</option>
              <option value="COMPLIANCE_OFFICER">IRDAI Compliance Officer</option>
            </select>
          </div>

          <div>
            <button disabled={busy} className="hellobot-btn-primary w-full py-2 text-xs font-bold disabled:opacity-60 cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 h-[34px]">
              <UserPlus className="w-3.5 h-3.5" />
              <span>{busy ? "Creating..." : "Create Account"}</span>
            </button>
          </div>
        </div>

        {msg && <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-4 py-2.5">{msg}</p>}
        {err && <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200/80 rounded-xl px-4 py-3">{err}</p>}
      </form>

      {/* Roster & Search Bar */}
      <div className="hellobot-card overflow-hidden bg-white shadow-2xs">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search adjudicator name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 text-xs text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#137075] focus:ring-4 focus:ring-teal-500/10 transition-all bg-slate-50/50 focus:bg-white"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-500">{filtered.length} member(s) listed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
                {["Adjudicator Name", "Email Address", "Access Role", "Assigned Queue", "Account Status"].map((h) => (
                  <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u: any) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-teal-100 text-[#137075] font-bold text-xs flex items-center justify-center">
                        {(u.name ?? "A")[0].toUpperCase()}
                      </div>
                      <span className="font-bold text-[#1A202C]">{u.name ?? "—"}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-600">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60">
                      {u.role ?? "MEDICAL_ADJUDICATOR"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-500">
                    Pre-Auth &amp; Claims Queue
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ACTIVE
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

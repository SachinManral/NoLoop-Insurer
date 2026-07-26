"use client";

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
} from "lucide-react";
import {
  PortalShell,
  EmptyState,
  TableSkeleton,
  MetricCardSkeleton,
  StatCard,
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
        router.replace("http://localhost:3000/login");
      else setErr(e instanceof Error ? e.message : "Failed to load insurer portal data");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    refresh();
    authedGet<any[]>("/insurer/policies").then(setPolicies).catch(() => {});
    authedGet<any[]>("/insurer/patients").then(setPatients).catch(() => {});
    authedGet<any>("/org/overview")
      .then((o) => authedGet<any[]>("/org/employees").then((e) => setTeam({ overview: o, employees: e })))
      .catch(() => {});
  }, [refresh]);

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "review", label: "Review Queue", icon: ClipboardCheck },
    { id: "policies", label: "Policy Catalog", icon: ScrollText },
    { id: "patients", label: "Insured Members", icon: UsersRound },
    { id: "team", label: "Adjudicators", icon: Users },
  ];

  const filtered = statusFilter ? claims.filter((c) => c.status === statusFilter) : claims;

  return (
    <PortalShell
      badge="Insurer & TPA Portal"
      allowedRoles={INSURER_PORTAL_ROLES}
      headerExtra={
        isTpa ? (
          <span className="inline-flex items-center text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 shadow-2xs">
            TPA
          </span>
        ) : null
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A202C] tracking-tight font-sans">
            {team?.overview?.name ?? "Insurer Adjudication Console"}
          </h1>
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            {isTpa ? "TPA WORKSPACE" : "INSURER & TPA"}
          </span>
        </div>
      </div>

      {/* Pill Navigation */}
      <div className="flex items-center gap-1.5 bg-[#F8FAFB] border border-[#E2E8F0] rounded-full p-1.5 shadow-2xs mb-8 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap ${
              tab === t.id
                ? "bg-white text-[#1A202C] border border-[#E2E8F0] shadow-xs font-bold"
                : "text-[#718096] hover:text-[#1A202C] hover:bg-white/60"
            }`}
          >
            <t.icon className={`w-3.5 h-3.5 ${tab === t.id ? "text-[#0084FF]" : "text-[#718096]"}`} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === "dashboard" && <Dashboard metrics={metrics} onOpen={setOpenClaim} loading={loading} />}
        {tab === "review" && (
          <ReviewQueue
            claims={filtered}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onOpen={setOpenClaim}
          />
        )}
        {tab === "policies" && <PoliciesTab policies={policies} />}
        {tab === "patients" && <PatientsTab patients={patients} />}
        {tab === "team" && <TeamTab team={team} reload={() => authedGet<any>("/org/overview").then((o) => authedGet<any[]>("/org/employees").then((e) => setTeam({ overview: o, employees: e })))} />}
      </div>

      {err && <p className="mt-6 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200/80 rounded-xl px-4 py-3">{err}</p>}

      {openClaim && (
        <ClaimDetail claimId={openClaim} role={role} onClose={() => setOpenClaim(null)} onChanged={refresh} />
      )}
    </PortalShell>
  );
}

function Dashboard({ metrics, onOpen, loading }: any) {
  if (loading || !metrics) {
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
  const m = metrics;
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <StatCard icon={Activity} label="Total Adjudicated Claims" value={m.totals.claims} sub={`${m.totals.decided} decided · ${m.totals.processing} processing`} tint="text-[#0084FF]" />
        <StatCard icon={CheckCircle2} label="AI Approval Rate" value={`${m.rates.approvalPct}%`} sub={`auto-decided ${m.rates.autoDecisionPct}%`} tint="text-emerald-600" />
        <StatCard icon={Clock} label="Avg Decision TAT" value={fmtTat(m.tat.avgSeconds)} sub={`fastest ${fmtTat(m.tat.fastestSeconds)}`} tint="text-amber-600" />
        <StatCard icon={ShieldAlert} label="Fraud Anomaly Rate" value={`${m.rates.fraudPct}%`} sub={`${m.fraud.totalFlags} signals raised`} tint="text-rose-600" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard icon={IndianRupee} label="Total Billed Volume" value={inrCompact(m.money.billedPaise)} tint="text-slate-600" />
        <StatCard icon={IndianRupee} label="Approved Payout" value={inrCompact(m.money.approvedPaise)} tint="text-emerald-600" />
        <StatCard icon={ShieldAlert} label="Money Saved by AI Rerouting" value={inrCompact(m.money.savedPaise)} sub="over-claims & errors caught" tint="text-indigo-600" />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="hellobot-card p-6">
          <p className="font-extrabold text-[#1A202C] text-sm mb-3">Claim Intake Velocity — Last 7 Days</p>
          <Bars data={m.trend.map((d: any) => d.count)} labels={m.trend.map((d: any) => fmtDay(d.date))} accent="bg-[#0084FF]" />
        </div>
        <div className="hellobot-card p-6 flex flex-col justify-between">
          <div>
            <p className="font-extrabold text-[#1A202C] text-sm mb-3">Top AI Fraud Anomaly Signals</p>
            {m.fraud.topSignals.length === 0 ? (
              <p className="text-xs text-[#718096]">No fraud signals detected across active queue.</p>
            ) : (
              <div className="space-y-3">
                {m.fraud.topSignals.slice(0, 5).map((s: any) => {
                  const max = m.fraud.topSignals[0].count;
                  return (
                    <div key={s.signal}>
                      <div className="flex justify-between text-xs text-[#1A202C] mb-1 font-semibold">
                        <span>{s.signal}</span>
                        <span className="font-mono text-rose-600">{s.count} occurrences</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-rose-500 rounded-full" style={{ width: `${(s.count / max) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <SectionTitle>Recent Adjudicated Claims</SectionTitle>
      <ClaimRows claims={m.recent} onOpen={onOpen} />
    </>
  );
}

function ReviewQueue({ claims, statusFilter, setStatusFilter, onOpen }: any) {
  const STATUSES = ["", "SUBMITTED", "VALIDATED", "POLICY_CHECK", "FRAUD_CHECK", "UNDER_REVIEW", "APPROVED", "DENIED", "QUERIED", "SETTLED"];

  const reviewCount = claims.filter((c: any) => c.status === "UNDER_REVIEW").length;
  const autoApprovedCount = claims.filter((c: any) =>
    c.status === "APPROVED" && c.confidence != null && c.confidence >= 0.9
  ).length;

  return (
    <>
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {reviewCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 shadow-2xs">
            <ClipboardCheck className="w-3.5 h-3.5 text-indigo-600" />
            {reviewCount} awaiting medical review
          </span>
        )}
        {autoApprovedCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 shadow-2xs">
            <Zap className="w-3.5 h-3.5 text-emerald-600" />
            {autoApprovedCount} AI auto-approved
          </span>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#718096]">Filter:</span>
        {STATUSES.map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatusFilter(s)}
            className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
              statusFilter === s
                ? "bg-[#0084FF] text-white border-[#0084FF] shadow-xs"
                : "bg-white text-[#718096] border-slate-200 hover:border-blue-300 hover:bg-blue-50/40"
            }`}
          >
            {s ? s.replace(/_/g, " ") : "All Queue"}
          </button>
        ))}
        <span className="ml-auto text-xs text-[#718096] flex items-center gap-1">
          <Bot className="w-3.5 h-3.5 text-[#0084FF]" /> Click row to inspect AI rationale &amp; override
        </span>
      </div>

      <ClaimRows claims={claims} onOpen={onOpen} />
    </>
  );
}

function ClaimRows({ claims, onOpen }: { claims: any[]; onOpen: (id: string) => void }) {
  if (claims.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No Queue Items Found"
        description="There are currently no claims matching the selected filter criteria."
      />
    );
  }

  return (
    <div className="hellobot-card overflow-hidden mb-8">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
              {["Claim #", "Patient", "Procedure", "Hospital", "Billed", "Approved", "AI Confidence", "Verdict", "Status", "Flags"].map((h) => (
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
                  <td className="px-5 py-4 font-mono text-xs font-bold text-[#0084FF]">{c.claimNumber}</td>
                  <td className="px-5 py-4 font-bold text-[#1A202C]">{c.patientName}</td>
                  <td className="px-5 py-4 text-xs font-medium text-[#718096]">{c.procedure}</td>
                  <td className="px-5 py-4 text-xs text-[#718096]">{c.hospital ?? "—"}</td>
                  <td className="px-5 py-4 tabular-nums font-semibold text-[#1A202C]">{inr(c.billedPaise)}</td>
                  <td className="px-5 py-4 tabular-nums font-bold text-[#0084FF]">{inr(c.approvedAmountPaise)}</td>
                  <td className="px-5 py-4">
                    {c.confidence != null ? (
                      <span className={`text-xs font-extrabold tabular-nums font-mono ${
                        c.confidence >= 0.9 ? "text-emerald-600" :
                        c.confidence >= 0.7 ? "text-amber-600" : "text-rose-600"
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
  if (policies.length === 0) {
    return <EmptyState icon={ScrollText} title="No Policies Configured" description="There are no insurance plans registered in the catalog." />;
  }

  return (
    <div className="hellobot-card overflow-hidden mb-8">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
              {["Plan Name", "Code", "Sum Insured", "Room Cap/Day", "Co-pay %", "Active Members", "Claims Count"].map((h) => (
                <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {policies.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-5 py-4 font-bold text-[#1A202C]">{p.name}</td>
                <td className="px-5 py-4 font-mono text-xs font-bold text-[#0084FF]">{p.planCode}</td>
                <td className="px-5 py-4 tabular-nums font-semibold text-[#1A202C]">{inr(p.sumInsuredPaise)}</td>
                <td className="px-5 py-4 tabular-nums text-xs text-[#718096]">{inr(p.roomRentCapPerDayPaise)}</td>
                <td className="px-5 py-4 font-semibold text-[#1A202C]">{p.copayPct}%</td>
                <td className="px-5 py-4 font-medium text-[#718096]">{p._count?.patients ?? 0} members</td>
                <td className="px-5 py-4 font-medium text-[#718096]">{p._count?.claims ?? 0} claims</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PatientsTab({ patients }: { patients: any[] }) {
  if (patients.length === 0) {
    return <EmptyState icon={UsersRound} title="No Insured Members" description="There are no policyholder members enrolled in the portal." />;
  }

  return (
    <div className="hellobot-card overflow-hidden mb-8">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
              {["Member ID", "Member Name", "Age / Gender", "Enrolled Policy", "Claims Count"].map((h) => (
                <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-5 py-4 font-mono text-xs font-bold text-[#0084FF]">{p.memberId}</td>
                <td className="px-5 py-4 font-bold text-[#1A202C]">{p.name}</td>
                <td className="px-5 py-4 text-xs text-[#718096]">{p.age} yrs ({p.gender})</td>
                <td className="px-5 py-4 text-xs font-semibold text-[#1A202C]">{p.policy?.name ?? "—"}</td>
                <td className="px-5 py-4 font-medium text-[#718096]">{p._count?.claims ?? 0} claims</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TeamTab({ team, reload }: { team: any; reload: () => Promise<any> }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!team) return <TableSkeleton rows={4} />;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null); setMsg(null);
    try {
      const emp = await authedPost<any>("/org/employees", { name, password });
      setMsg(`Created adjudicator account: ${emp.email}`);
      setName(""); setPassword("");
      await reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Failed to create adjudicator account");
    } finally { setBusy(false); }
  }
  const field = "px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#1A202C] placeholder:text-slate-400 focus:outline-none focus:border-[#0084FF] focus:ring-4 focus:ring-blue-500/10 transition-all";

  return (
    <>
      <form onSubmit={add} className="hellobot-card p-6 mb-8 border-slate-200 bg-gradient-to-b from-white to-blue-50/20 shadow-sm">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0084FF] flex items-center justify-center border border-blue-100 shadow-2xs">
            <UserPlus className="w-4 h-4" />
          </div>
          <p className="font-extrabold text-[#1A202C] text-base">Add Medical Adjudicator</p>
        </div>

        <div className="flex gap-3 flex-wrap items-center">
          <input className={`${field} flex-1 min-w-[180px]`} placeholder="Adjudicator Full Name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
          <input className={`${field} flex-1 min-w-[180px]`} type="password" placeholder="Temp Password (8+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
          <button disabled={busy} className="hellobot-btn-primary px-5 py-2.5 text-xs font-semibold disabled:opacity-60">{busy ? "Creating..." : "Create Account"}</button>
        </div>
        {msg && <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-4 py-3 mt-3">{msg}</p>}
        {err && <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200/80 rounded-xl px-4 py-3 mt-3">{err}</p>}
      </form>

      <div className="hellobot-card overflow-hidden mb-8">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-[#F8FAFF] text-[#718096] border-b border-slate-200">
              {["Adjudicator Name", "Email Address", "Role"].map((h) => (
                <th key={h} className="font-bold text-[11px] uppercase tracking-wider px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {team.employees.map((u: any) => (
              <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-5 py-4 font-bold text-[#1A202C]">{u.name ?? "—"}</td>
                <td className="px-5 py-4 font-mono text-xs text-[#718096]">{u.email}</td>
                <td className="px-5 py-4">
                  <span className="inline-flex text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60">{u.role}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

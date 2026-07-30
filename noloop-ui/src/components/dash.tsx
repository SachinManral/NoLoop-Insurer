import type { LucideIcon } from "lucide-react";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tint = "text-[#137075]",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: LucideIcon;
  tint?: string;
}) {
  return (
    <div className="hellobot-card p-4 sm:p-4.5 flex flex-col justify-between transition-all duration-200">
      {Icon && (
        <div className="w-8.5 h-8.5 rounded-lg bg-blue-50/80 text-[#137075] border border-blue-100/60 flex items-center justify-center mb-2.5 shadow-2xs shrink-0">
          <Icon className={`w-4 h-4 ${tint}`} />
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

const STATUS_COLORS: Record<string, string> = {
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  SETTLED: "bg-teal-50 text-teal-700 border-teal-200/60",
  DENIED: "bg-rose-50 text-rose-700 border-rose-200/60",
  QUERIED: "bg-amber-50 text-amber-700 border-amber-200/60",
  UNDER_REVIEW: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
  PROCESSING: "bg-blue-50 text-[#137075] border-blue-200/60",
  SUBMITTED: "bg-slate-100 text-slate-700 border-slate-200/60",
  VALIDATED: "bg-blue-50 text-blue-700 border-blue-200/60",
  POLICY_CHECK: "bg-violet-50 text-violet-700 border-violet-200/60",
  FRAUD_CHECK: "bg-amber-50 text-amber-700 border-amber-200/60",
  RETURNED_TO_HOSPITAL: "bg-rose-50 text-rose-700 border-rose-200/60",
  // Generic entity statuses (admin site)
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  REVOKED: "bg-rose-50 text-rose-700 border-rose-200/60",
};

const VERDICT_COLORS: Record<string, string> = {
  APPROVE: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  DENY: "bg-rose-50 text-rose-700 border-rose-200/60",
  QUERY: "bg-amber-50 text-amber-700 border-amber-200/60",
};

export function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] ?? "bg-slate-100 text-slate-700 border-slate-200/60";
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shadow-2xs transition-all ${c}`}>
      {(status === "APPROVED" || status === "ACTIVE") && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
      {(status === "DENIED" || status === "REVOKED") && <XCircle className="w-3 h-3 text-rose-600" />}
      {status === "QUERIED" && <AlertCircle className="w-3 h-3 text-amber-600" />}
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function VerdictBadge({ verdict }: { verdict: string | null }) {
  if (!verdict) return <span className="text-slate-300">—</span>;
  const c = VERDICT_COLORS[verdict] ?? "bg-slate-100 text-slate-700 border-slate-200/60";
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border shadow-2xs ${c}`}>
      {verdict}
    </span>
  );
}

const SEVERITY_COLORS: Record<string, string> = {
  HIGH: "bg-rose-50 text-rose-700 border-rose-200/60",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200/60",
  LOW: "bg-slate-100 text-slate-700 border-slate-200/60",
};

export function SeverityBadge({ severity }: { severity: string }) {
  const c = SEVERITY_COLORS[severity] ?? SEVERITY_COLORS.LOW;
  return (
    <span className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full border ${c}`}>
      {severity}
    </span>
  );
}

export function Bars({
  data,
  labels,
  accent = "bg-[#137075]",
}: {
  data: number[];
  labels?: string[];
  accent?: string;
}) {
  const max = Math.max(1, ...data);
  return (
    <div className="flex items-end gap-2 h-24 pt-2">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full">
          <div className="w-full flex items-end justify-center flex-1">
            <div
              className={`w-full rounded-t-lg ${accent} transition-all duration-300 hover:opacity-90`}
              style={{ height: `${Math.max(6, (v / max) * 100)}%` }}
              title={`${v}`}
            />
          </div>
          {labels && (
            <span className="text-[10px] font-semibold text-[#718096] leading-none">{labels[i]}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-8 mb-4 text-lg font-extrabold text-[#1A202C] tracking-tight">{children}</h2>;
}

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200 w-full ${wide ? "max-w-3xl" : "max-w-lg"} my-8 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-[#F8FAFF] sticky top-0 z-10">
          <h3 className="text-base font-extrabold text-[#1A202C] tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-[#1A202C] p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

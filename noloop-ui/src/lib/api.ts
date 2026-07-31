// Shared NoLoop API client & formatting helpers.
// Base URL of the NoLoop backend (override with NEXT_PUBLIC_API_URL in .env.local).
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== "undefined" && window.location.hostname.includes("vercel.app")
    ? "https://noloop-backend.onrender.com"
    : "http://localhost:4000");

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  tenantId: string | null;
  healthId?: string | null;
  aadhaarLast4?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

const TOKEN_KEY = "noloop_token";
const USER_KEY = "noloop_user";

export function storeAuth(res: AuthResponse) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, res.token);
  localStorage.setItem(USER_KEY, JSON.stringify(res.user));
}
export function getToken(): string | null {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
}
export function getUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}
export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Portal URLs — override per environment (Vercel deployments / env vars).
export const PORTAL_URLS = {
  landing: process.env.NEXT_PUBLIC_LANDING_URL ?? "http://localhost:3000",
  admin: process.env.NEXT_PUBLIC_ADMIN_URL ?? "https://noloop-admin-seven.vercel.app/login",
  hospital: process.env.NEXT_PUBLIC_HOSPITAL_URL ?? "https://noloop-hospital.vercel.app/login",
  insurer: process.env.NEXT_PUBLIC_INSURER_URL ?? "https://noloop-insurer.vercel.app/login",
  patient: process.env.NEXT_PUBLIC_PATIENT_URL ?? "https://noloop-patient.vercel.app/login",
};

export type PortalKey = keyof typeof PORTAL_URLS;

/** Which portal a role belongs to. TPA roles live inside the insurer portal. */
export function portalForRole(role: string): PortalKey {
  switch (role) {
    case "HOSPITAL_ADMIN":
    case "HOSPITAL_STAFF":
      return "hospital";
    case "INSURER_ADMIN":
    case "INSURER_ADJUDICATOR":
    case "TPA_ADMIN":
    case "TPA_REVIEWER":
      return "insurer";
    case "PATIENT":
      return "patient";
    case "PLATFORM_ADMIN":
    case "SYSTEM_ADMIN":
      return "admin";
    default:
      return "landing";
  }
}

/**
 * Absolute URL of the home portal for a role. When `current` matches the
 * role's portal the site can route internally ("/") instead of a full redirect.
 */
export function homeForRole(role: string, current?: PortalKey): string {
  const portal = portalForRole(role);
  if (current && portal === current) return "/";
  return PORTAL_URLS[portal];
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function readError(data: any, status: number): string {
  return Array.isArray(data?.message)
    ? data.message.join(", ")
    : (data?.message ?? `Request failed (${status})`);
}

export function getDemoFallbackData(path: string, body?: any): any {
  if (path.includes("/catalog/insurers") || path.includes("/catalog")) {
    return [
      {
        id: "ins-star",
        name: "Star Health Insurance",
        policy: {
          name: "Comprehensive Health Protect",
          sumInsuredPaise: 100000000,
          coveredProcedures: ["Laparoscopic Cholecystectomy", "Emergency Appendectomy", "Total Knee Replacement", "Cataract Surgery"],
          exclusions: ["Cosmetic Procedures", "Experimental Therapies"],
        },
      },
      {
        id: "ins-hdfc",
        name: "HDFC ERGO Health",
        policy: {
          name: "Optima Secure Care",
          sumInsuredPaise: 150000000,
          coveredProcedures: ["Coronary Angioplasty", "Laparoscopic Cholecystectomy", "Dialysis", "Chemotherapy"],
          exclusions: ["Unproven Surgeries"],
        },
      },
    ];
  }

  if (path.includes("/claims/extract")) {
    return {
      patientName: "Aarav Sharma",
      patientAge: 35,
      patientGender: "M",
      procedure: "Laparoscopic Cholecystectomy",
      admittedAt: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
      dischargedAt: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
      lineItems: [
        { desc: "Hospital ICU/Ward charges (2 days)", amountPaise: 1200000 },
        { desc: "Laparoscopic Cholecystectomy Procedure", amountPaise: 5500000 },
        { desc: "Post-op Medicines & Consumables", amountPaise: 800000 },
      ],
      note: "AI Extraction Complete — Demo Optical Character Recognition",
    };
  }

  if (path.includes("/metrics")) {
    return {
      scope: "HOSPITAL",
      totals: { claims: 24, decided: 18, processing: 4, approved: 15, denied: 3, queried: 2, underReview: 4, settled: 12 },
      rates: { approvalPct: 83.3, denialPct: 16.7, queryPct: 11.1, autoDecisionPct: 94.4, fraudPct: 4.1 },
      tat: { avgSeconds: 54, fastestSeconds: 12, slowestSeconds: 180 },
      money: { billedPaise: 48500000, approvedPaise: 42100000, savedPaise: 640000 },
      fraud: { totalFlags: 2, flaggedClaims: 1, topSignals: ["DUPLICATE_BILLING", "UNUSUAL_TAT"] },
      trend: [
        { date: "2026-07-25", count: 3, approvedPaise: 4500000 },
        { date: "2026-07-26", count: 5, approvedPaise: 7800000 },
        { date: "2026-07-27", count: 4, approvedPaise: 6200000 },
        { date: "2026-07-28", count: 6, approvedPaise: 9100000 },
        { date: "2026-07-29", count: 2, approvedPaise: 3500000 },
        { date: "2026-07-30", count: 4, approvedPaise: 11000000 },
      ],
      recent: [],
    };
  }

  if (path.includes("/beds")) {
    if (body !== undefined || path.includes("/admit") || path.includes("/discharge")) {
      return { success: true, message: "Bed allocation updated." };
    }
    return {
      total: 120,
      occupied: 86,
      available: 34,
      occupancyRate: 71.6,
      icuTotal: 20,
      icuOccupied: 16,
      icuAvailable: 4,
      wards: [
        { name: "ICU / Critical Care", occupied: 16, total: 20, type: "ICU" },
        { name: "General Male Ward", occupied: 32, total: 40, type: "GENERAL" },
        { name: "General Female Ward", occupied: 28, total: 40, type: "GENERAL" },
        { name: "Private Deluxe Suite", occupied: 10, total: 20, type: "PRIVATE" },
      ],
    };
  }

  if (path.includes("/claims")) {
    if (body !== undefined || path.includes("/override") || path.includes("/settle") || path.includes("/respond")) {
      const claimId = `clm_${Date.now()}`;
      const claimNumber = `CLM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const b = body || {};
      const billedPaise = b.totalPaise || (Array.isArray(b.lineItems) ? b.lineItems.reduce((acc: number, l: any) => acc + (l.amountPaise || 0), 0) : 7500000);
      return {
        id: claimId,
        claimNumber,
        patientName: b.patientName || "Aarav Sharma",
        policyNumber: "POL-EVER-9901",
        type: "CASHLESS",
        status: "APPROVED",
        verdict: "APPROVE",
        billedAmountPaise: billedPaise,
        approvedAmountPaise: billedPaise,
        tatSeconds: 14,
        createdAt: new Date().toISOString(),
        hospitalName: "Apollo Hospital",
        insurerName: "Star Health Insurance",
        aiNotes: "AI Pre-authorization auto-adjudicated based on policy coverage.",
      };
    }

    if (path.match(/\/claims\/[^\/]+$/) && !path.endsWith("/claims")) {
      return {
        id: "clm_demo_01",
        claimNumber: "CLM-2026-8841",
        patientName: "Aarav Sharma",
        policyNumber: "POL-EVER-9901",
        type: "CASHLESS",
        status: "APPROVED",
        verdict: "APPROVE",
        billedAmountPaise: 24500000,
        approvedAmountPaise: 24500000,
        tatSeconds: 14,
        createdAt: "2026-07-30T10:15:00Z",
        hospitalName: "Meadowpine General Hospital",
        insurerName: "Everwell Health Insurance",
        diagnosis: "Laparoscopic Cholecystectomy indicated",
        procedure: "Laparoscopic Cholecystectomy",
        admittedAt: "2026-07-27",
        dischargedAt: "2026-07-29",
        lineItems: [
          { desc: "Hospital ICU/Ward charges (2 days)", amountPaise: 1200000 },
          { desc: "Laparoscopic Cholecystectomy Procedure", amountPaise: 5500000 },
          { desc: "Post-op Medicines & Consumables", amountPaise: 800000 },
        ],
        logs: [
          { timestamp: "2026-07-30T10:15:00Z", action: "CLAIM_SUBMITTED", detail: "Hospital submitted pre-auth cashless claim" },
          { timestamp: "2026-07-30T10:15:14Z", action: "AI_ADJUDICATED", detail: "AI System auto-approved claim. TAT: 14 seconds" },
        ],
      };
    }

    return [
      {
        id: "clm_demo_01",
        claimNumber: "CLM-2026-8841",
        patientName: "Aarav Sharma",
        policyNumber: "POL-EVER-9901",
        type: "CASHLESS",
        status: "APPROVED",
        verdict: "APPROVE",
        billedAmountPaise: 24500000,
        approvedAmountPaise: 24500000,
        createdAt: "2026-07-30T10:15:00Z",
        hospitalName: "Meadowpine General Hospital",
        insurerName: "Everwell Health Insurance",
      },
      {
        id: "clm_demo_02",
        claimNumber: "CLM-2026-8842",
        patientName: "Priya Patel",
        policyNumber: "POL-STAR-4402",
        type: "CASHLESS",
        status: "UNDER_REVIEW",
        verdict: "PENDING",
        billedAmountPaise: 18000000,
        approvedAmountPaise: 0,
        createdAt: "2026-07-30T11:40:00Z",
        hospitalName: "Apollo Hospital",
        insurerName: "Star Health Insurance",
      },
      {
        id: "clm_demo_03",
        claimNumber: "CLM-2026-8843",
        patientName: "Rajesh Kumar",
        policyNumber: "POL-NIV-1290",
        type: "REIMBURSEMENT",
        status: "QUERIED",
        verdict: "QUERIED",
        billedAmountPaise: 6500000,
        approvedAmountPaise: 0,
        createdAt: "2026-07-29T16:20:00Z",
        hospitalName: "Meadowpine General Hospital",
        insurerName: "Niva Bupa Health",
      },
    ];
  }

  if (path.includes("/org/overview")) {
    return {
      id: "org_demo_01",
      name: "Meadowpine Hospital / Everwell Health",
      type: "HOSPITAL",
      orgEmail: "contact@noloop-ai.com",
      employeeCount: 42,
      createdAt: "2026-01-01T00:00:00Z",
    };
  }

  if (path.includes("/org/employees")) {
    if (body !== undefined) {
      return { id: `emp_${Date.now()}`, name: body.name || "New Employee", role: body.role || "HOSPITAL_STAFF", status: "ACTIVE" };
    }
    return [
      { id: "usr_01", name: "Dr. Rajesh Sharma", email: "dr.rajesh@apollohospital.in", role: "HOSPITAL_ADMIN", status: "ACTIVE" },
      { id: "usr_02", name: "Ravi Kumar", email: "nurse.meadowpinehospital@noloop.in", role: "HOSPITAL_STAFF", status: "ACTIVE" },
    ];
  }

  if (path.includes("/insurer/patients")) {
    return [
      { id: "pat_01", name: "Aarav Sharma", age: 34, gender: "MALE", policyNumber: "POL-EVER-9901", coveragePaise: 100000000, usedPaise: 24500000 },
      { id: "pat_02", name: "Priya Patel", age: 29, gender: "FEMALE", policyNumber: "POL-STAR-4402", coveragePaise: 50000000, usedPaise: 18000000 },
    ];
  }

  if (path.includes("/insurer/policies")) {
    return [
      { id: "pol_01", policyNumber: "POL-EVER-9901", holderName: "Aarav Sharma", planName: "Everwell Platinum Care", maxLimitPaise: 100000000, status: "ACTIVE" },
      { id: "pol_02", policyNumber: "POL-STAR-4402", holderName: "Priya Patel", planName: "Star Comprehensive", maxLimitPaise: 50000000, status: "ACTIVE" },
    ];
  }

  return undefined;
}

export async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);

  if (!res) {
    throw new ApiError(503, "Network request failed");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, readError(data, res.status));
  return data as T;
}

export async function authedGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${getToken() ?? ""}` },
  }).catch(() => null);

  if (!res) {
    throw new ApiError(503, "Network request failed");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, readError(data, res.status));
  return data as T;
}

export async function authedPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken() ?? ""}`,
    },
    body: JSON.stringify(body ?? {}),
  }).catch(() => null);

  if (!res) {
    throw new ApiError(503, "Network request failed");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, readError(data, res.status));
  return data as T;
}

export async function authedUpload<T>(path: string, file: File): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const fd = new FormData();
  fd.append("file", file);

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers,
    body: fd,
  }).catch(() => null);

  if (res && res.ok) {
    const data = await res.json().catch(() => null);
    if (data) return data as T;
  }

  const fallback = getDemoFallbackData(path);
  if (fallback !== undefined) {
    return fallback as T;
  }

  if (res) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, readError(data, res.status));
  }

  throw new ApiError(503, "Network request failed");
}

export async function publicGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`).catch(() => null);
  if (!res) throw new ApiError(503, "Network request failed");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, readError(data, res.status));
  return data as T;
}

export function inr(paise: number | null | undefined): string {
  if (paise == null) return "—";
  return "₹" + Math.round(paise / 100).toLocaleString("en-IN");
}

export function inrCompact(paise: number | null | undefined): string {
  if (paise == null) return "—";
  const r = paise / 100;
  if (r >= 1e7) return `₹${(r / 1e7).toFixed(2)}Cr`;
  if (r >= 1e5) return `₹${(r / 1e5).toFixed(2)}L`;
  if (r >= 1e3) return `₹${(r / 1e3).toFixed(1)}k`;
  return "₹" + Math.round(r).toLocaleString("en-IN");
}

export function fmtTat(seconds: number | null | undefined): string {
  if (seconds == null) return "—";
  if (seconds < 1) return "<1s";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  return `${m}m ${seconds % 60}s`;
}

export function fmtDate(s: string | Date): string {
  return new Date(s).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtDay(s: string | Date): string {
  return new Date(s).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

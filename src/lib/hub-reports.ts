import {
  calculateTcmConstitution,
  type TcmScoringResult,
} from "@/lib/tcm-scoring-engine";
import {
  calculatePss10Score,
  type PssScoringResult,
} from "@/lib/pss-engine";
import type { TcmGender } from "@/lib/tcm-schema";

export interface StoredTcmReport extends TcmScoringResult {
  id: string;
  durationSeconds: number;
  completedAt: string;
  createdAt: string;
}

export interface StoredPssReport extends PssScoringResult {
  id: string;
  durationSeconds: number;
  completedAt: string;
  createdAt: string;
}

const TCM_STORAGE_KEY = "tcm_completed_reports_v1";
const PSS_STORAGE_KEY = "pss10_completed_reports_v1";

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// ===== 中医体质报告本地读写 =====

export function getLocalTcmReports(): StoredTcmReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TCM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredTcmReport[]) : [];
  } catch {
    return [];
  }
}

export function getLocalTcmReportById(id: string): StoredTcmReport | null {
  return getLocalTcmReports().find((r) => r.id === id) ?? null;
}

export function saveLocalTcmReport(
  answers: Record<number | string, number>,
  gender: TcmGender,
  durationSeconds: number
): StoredTcmReport {
  const scoring = calculateTcmConstitution(answers, {
    gender,
    durationSeconds,
  });
  const now = new Date().toISOString();
  const report: StoredTcmReport = {
    ...scoring,
    id: createId("tcm"),
    durationSeconds: Math.max(1, Math.floor(durationSeconds)),
    completedAt: now,
    createdAt: now,
  };
  const existing = getLocalTcmReports();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      TCM_STORAGE_KEY,
      JSON.stringify([report, ...existing].slice(0, 50))
    );
  }
  return report;
}

export function deleteLocalTcmReport(id: string): StoredTcmReport[] {
  const next = getLocalTcmReports().filter((r) => r.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(TCM_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

// ===== PSS-10 压力快测报告本地读写 =====

export function getLocalPssReports(): StoredPssReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PSS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredPssReport[]) : [];
  } catch {
    return [];
  }
}

export function getLocalPssReportById(id: string): StoredPssReport | null {
  return getLocalPssReports().find((r) => r.id === id) ?? null;
}

export function saveLocalPssReport(
  answers: Record<number | string, number>,
  durationSeconds: number
): StoredPssReport {
  const scoring = calculatePss10Score(answers);
  const now = new Date().toISOString();
  const report: StoredPssReport = {
    ...scoring,
    id: createId("pss"),
    durationSeconds: Math.max(1, Math.floor(durationSeconds)),
    completedAt: now,
    createdAt: now,
  };
  const existing = getLocalPssReports();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      PSS_STORAGE_KEY,
      JSON.stringify([report, ...existing].slice(0, 50))
    );
  }
  return report;
}

export function deleteLocalPssReport(id: string): StoredPssReport[] {
  const next = getLocalPssReports().filter((r) => r.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PSS_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

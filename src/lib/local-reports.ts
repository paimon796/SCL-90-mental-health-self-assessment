import {
  calculateScl90Score,
  type FactorScoreResult,
  type SeverityLevel,
} from "@/lib/scoring-engine";
import { generateRuleBasedInsight } from "@/lib/ai-insight";

export interface StoredReport {
  id: string;
  scaleVersion: string;
  durationSeconds: number;
  completedAt: string;
  createdAt: string;
  totalScore: number;
  gsi: number;
  negativeCount: number;
  positiveCount: number;
  psdi: number;
  factorScores: FactorScoreResult[];
  isScreenPositive: boolean;
  positiveTriggerReasons: string[];
  hasCrisisAlert: boolean;
  validityWarning: string | null;
  overallLevel: SeverityLevel;
  overallLevelLabel: string;
  aiInsightText: string;
  aiProvider: "rule-fallback";
}

const REPORTS_STORAGE_KEY = "scl90_completed_reports_v1";

function generateReportId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().slice(0, 12);
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function getLocalReports(): StoredReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredReport[]) : [];
  } catch {
    return [];
  }
}

function persistReports(reports: StoredReport[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
}

export function getLocalReportById(id: string): StoredReport | null {
  const reports = getLocalReports();
  return reports.find((r) => r.id === id) ?? null;
}

export function saveLocalReport(
  answers: Record<number | string, number>,
  durationSeconds: number
): StoredReport {
  const scoring = calculateScl90Score(answers, { durationSeconds });
  const insight = generateRuleBasedInsight(scoring);
  const now = new Date().toISOString();

  const report: StoredReport = {
    id: generateReportId(),
    scaleVersion: scoring.scaleVersion,
    durationSeconds: Math.max(1, Math.floor(durationSeconds)),
    completedAt: now,
    createdAt: now,
    totalScore: scoring.totalScore,
    gsi: scoring.gsi,
    negativeCount: scoring.negativeCount,
    positiveCount: scoring.positiveCount,
    psdi: scoring.psdi,
    factorScores: scoring.factorScores,
    isScreenPositive: scoring.isScreenPositive,
    positiveTriggerReasons: scoring.positiveTriggerReasons,
    hasCrisisAlert: scoring.hasCrisisAlert,
    validityWarning: scoring.validityWarning,
    overallLevel: scoring.overallLevel,
    overallLevelLabel: scoring.overallLevelLabel,
    aiInsightText: insight,
    aiProvider: "rule-fallback",
  };

  const existing = getLocalReports();
  persistReports([report, ...existing].slice(0, 50));
  return report;
}

export function deleteLocalReport(id: string): StoredReport[] {
  const next = getLocalReports().filter((r) => r.id !== id);
  persistReports(next);
  return next;
}

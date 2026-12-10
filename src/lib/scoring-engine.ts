import { getScl90Scale } from "@/lib/scale-loader";
import type { FactorCode, MentalHealthScale } from "@/lib/scale-schema";

export type SeverityLevel = "NORMAL" | "MILD" | "MODERATE" | "SEVERE";

export interface FactorScoreResult {
  code: FactorCode;
  name: string;
  shortName: string;
  itemCount: number;
  rawSum: number;
  meanScore: number;
  normMean: number;
  normSd: number;
  positiveThreshold: number;
  isPositive: boolean;
  level: SeverityLevel;
  levelLabel: string;
  description: string;
  selfCareTip: string;
}

export interface ScoringResult {
  scaleVersion: string;
  totalScore: number;
  gsi: number;
  negativeCount: number;
  positiveCount: number;
  psdi: number;
  factorScores: FactorScoreResult[];
  isScreenPositive: boolean;
  positiveTriggerReasons: string[];
  hasCrisisAlert: boolean;
  crisisQuestionIds: number[];
  overallLevel: SeverityLevel;
  overallLevelLabel: string;
  validityWarning: string | null;
  answeredCount: number;
  totalQuestions: number;
}

export interface ScoringOptions {
  scale?: MentalHealthScale;
  durationSeconds?: number;
}

const LEVEL_RANK: Record<SeverityLevel, number> = {
  NORMAL: 0,
  MILD: 1,
  MODERATE: 2,
  SEVERE: 3,
};

export const SEVERITY_LABEL_MAP: Record<SeverityLevel, string> = {
  NORMAL: "正常范围",
  MILD: "轻度症状",
  MODERATE: "中度症状",
  SEVERE: "重度症状",
};

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function classifyScoreLevel(meanScore: number): SeverityLevel {
  if (meanScore >= 4.0) return "SEVERE";
  if (meanScore >= 3.0) return "MODERATE";
  if (meanScore >= 2.0) return "MILD";
  return "NORMAL";
}

export function calculateScl90Score(
  answers: Record<number | string, number>,
  options: ScoringOptions = {}
): ScoringResult {
  const scale = options.scale ?? getScl90Scale();
  const missingIds: number[] = [];

  let totalScore = 0;
  let totalWeight = 0;
  let negativeCount = 0;
  let positiveCount = 0;
  let positiveWeightedSum = 0;
  let positiveWeightSum = 0;
  const crisisQuestionIds: number[] = [];
  const effectiveScoreValues: number[] = [];

  const factorAccumulators = new Map<
    FactorCode,
    { rawSum: number; weightSum: number; count: number }
  >();

  for (const factor of scale.factors) {
    factorAccumulators.set(factor.code, { rawSum: 0, weightSum: 0, count: 0 });
  }

  for (const question of scale.questions) {
    const raw =
      answers[question.id] ?? answers[String(question.id)];

    if (raw === undefined || raw === null) {
      missingIds.push(question.id);
      continue;
    }

    if (!Number.isInteger(raw) || raw < 1 || raw > 5) {
      throw new Error(
        `题目 #${question.id} 的评分无效（收到 ${String(raw)}），必须为 1–5 之间的整数`
      );
    }

    const effectiveScore = question.reverseScored ? 6 - raw : raw;
    const weighted = effectiveScore * question.weight;

    effectiveScoreValues.push(effectiveScore);
    totalScore += weighted;
    totalWeight += question.weight;

    if (effectiveScore === 1) {
      negativeCount += 1;
    } else {
      positiveCount += 1;
      positiveWeightedSum += weighted;
      positiveWeightSum += question.weight;
    }

    if (question.crisisFlag && effectiveScore >= 3) {
      crisisQuestionIds.push(question.id);
    }

    const acc = factorAccumulators.get(question.factorCode);
    if (acc) {
      acc.rawSum += weighted;
      acc.weightSum += question.weight;
      acc.count += 1;
    }
  }

  if (missingIds.length > 0) {
    throw new Error(
      `尚有 ${missingIds.length} 道题目未作答（如第 ${missingIds.slice(0, 5).join("、")} 题），无法生成完整报告`
    );
  }

  const gsi = round2(totalScore / totalWeight);
  const psdi =
    positiveCount > 0 && positiveWeightSum > 0
      ? round2(positiveWeightedSum / positiveWeightSum)
      : 0;

  const factorScores: FactorScoreResult[] = scale.factors.map((factor) => {
    const acc = factorAccumulators.get(factor.code)!;
    const meanScore = acc.weightSum > 0 ? round2(acc.rawSum / acc.weightSum) : 0;
    const level = classifyScoreLevel(meanScore);
    const isPositive = meanScore >= factor.positiveThreshold;

    return {
      code: factor.code,
      name: factor.name,
      shortName: factor.shortName,
      itemCount: acc.count,
      rawSum: round2(acc.rawSum),
      meanScore,
      normMean: factor.normMean,
      normSd: factor.normSd,
      positiveThreshold: factor.positiveThreshold,
      isPositive,
      level,
      levelLabel: SEVERITY_LABEL_MAP[level],
      description: factor.description,
      selfCareTip: factor.selfCareTip,
    };
  });

  const positiveTriggerReasons: string[] = [];
  if (totalScore > 160) {
    positiveTriggerReasons.push(`总分 ${round2(totalScore)} 超过 160 分参考线`);
  }
  if (positiveCount > 43) {
    positiveTriggerReasons.push(`阳性项目数 ${positiveCount} 项超过 43 项参考线`);
  }
  const positiveFactors = factorScores.filter((f) => f.isPositive);
  if (positiveFactors.length > 0) {
    positiveTriggerReasons.push(
      `${positiveFactors.map((f) => f.name).join("、")}等 ${positiveFactors.length} 个因子均分 ≥ 2.0`
    );
  }

  const isScreenPositive = positiveTriggerReasons.length > 0;
  const hasCrisisAlert = crisisQuestionIds.length > 0;

  let overallLevel: SeverityLevel = classifyScoreLevel(gsi);
  for (const factor of factorScores) {
    if (LEVEL_RANK[factor.level] > LEVEL_RANK[overallLevel]) {
      overallLevel = factor.level;
    }
  }
  // 如果未达任意因子 >= 2.0，但总分 > 160 或阳性数 > 43，则至少标记为轻度关注
  if (overallLevel === "NORMAL" && isScreenPositive) {
    overallLevel = "MILD";
  }

  let validityWarning: string | null = null;
  const allIdentical =
    effectiveScoreValues.length > 0 &&
    effectiveScoreValues.every((v) => v === effectiveScoreValues[0]);

  if (
    typeof options.durationSeconds === "number" &&
    options.durationSeconds > 0 &&
    options.durationSeconds < 90
  ) {
    validityWarning =
      "您本次完成 90 道题目的耗时较短（少于 90 秒），部分选项可能未能充分结合近一周感受作答。建议在安静放松的环境下从容重测，以获得更具参考价值的评估。";
  } else if (allIdentical && effectiveScoreValues[0] > 1) {
    validityWarning =
      "检测到全部 90 道题目均选择了相同分值，可能存在连续机械点击的情况。如您确为真实体验，请忽略本提示并重点关注后续专业建议。";
  }

  return {
    scaleVersion: scale.version,
    totalScore: round2(totalScore),
    gsi,
    negativeCount,
    positiveCount,
    psdi,
    factorScores,
    isScreenPositive,
    positiveTriggerReasons,
    hasCrisisAlert,
    crisisQuestionIds,
    overallLevel,
    overallLevelLabel: SEVERITY_LABEL_MAP[overallLevel],
    validityWarning,
    answeredCount: scale.questions.length,
    totalQuestions: scale.questions.length,
  };
}

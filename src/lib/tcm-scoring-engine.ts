import { getTcmScale } from "@/lib/tcm-loader";
import type {
  TcmConstitutionCode,
  TcmGender,
  TcmScale,
} from "@/lib/tcm-schema";

export type TcmDetermination = "YES" | "TENDENCY" | "BASICALLY_YES" | "NO";

export interface TcmConstitutionScore {
  code: TcmConstitutionCode;
  name: string;
  shortName: string;
  isBalanced: boolean;
  itemCount: number;
  rawScore: number;
  convertedScore: number; // 0 - 100
  determination: TcmDetermination;
  determinationLabel: string;
  summary: string;
  traits: string;
  dietAdvice: string;
  lifestyleAdvice: string;
  exerciseAdvice: string;
  acupointAdvice: string;
}

export interface TcmScoringResult {
  scaleVersion: string;
  gender: TcmGender;
  constitutions: TcmConstitutionScore[];
  primaryConstitution: TcmConstitutionScore;
  confirmedBiased: TcmConstitutionScore[];
  tendencyBiased: TcmConstitutionScore[];
  isBalanced: boolean;
  summaryHeadline: string;
  wellnessSummary: string;
  validityWarning: string | null;
  answeredCount: number;
  totalQuestions: number;
}

const DETERMINATION_LABELS: Record<TcmDetermination, string> = {
  YES: "是",
  BASICALLY_YES: "基本是",
  TENDENCY: "倾向是",
  NO: "否",
};

function round1(val: number): number {
  return Math.round((val + Number.EPSILON) * 10) / 10;
}

export function calculateTcmConstitution(
  answers: Record<number | string, number>,
  options: { scale?: TcmScale; gender?: TcmGender; durationSeconds?: number } = {}
): TcmScoringResult {
  const scale = options.scale ?? getTcmScale();
  const gender: TcmGender = options.gender ?? "female";
  const missingIds: number[] = [];
  const rawValues: number[] = [];

  for (const q of scale.questions) {
    const raw = answers[q.id] ?? answers[String(q.id)];
    if (raw === undefined || raw === null) {
      missingIds.push(q.id);
      continue;
    }
    if (!Number.isInteger(raw) || raw < 1 || raw > 5) {
      throw new Error(
        `第 ${q.id} 题评分无效（收到 ${String(raw)}），必须为 1–5 之间的整数`
      );
    }
    rawValues.push(raw);
  }

  if (missingIds.length > 0) {
    throw new Error(
      `尚有 ${missingIds.length} 道题目未作答（如第 ${missingIds.slice(0, 5).join("、")} 题），无法完成体质判定`
    );
  }

  // 第一步：计算 9 种体质的原始分与转化分（0–100）
  const rawResults = scale.constitutions.map((c) => {
    let rawScore = 0;
    for (const mapping of c.questionMappings) {
      const val = answers[mapping.questionId] ?? answers[String(mapping.questionId)];
      const effective = mapping.reverseScored ? 6 - val : val;
      rawScore += effective;
    }
    const n = c.questionMappings.length;
    const convertedScore = round1(((rawScore - n) / (n * 4)) * 100);
    return { def: c, itemCount: n, rawScore, convertedScore };
  });

  // 第二步：依据 ZYYXH/T157-2009 标准进行偏颇体质与平和质判定
  const biasedScores = rawResults.filter((r) => !r.def.isBalanced);
  const maxBiasedScore = Math.max(...biasedScores.map((r) => r.convertedScore));

  const constitutions: TcmConstitutionScore[] = rawResults.map((r) => {
    let determination: TcmDetermination;

    if (r.def.isBalanced) {
      if (r.convertedScore >= 60 && maxBiasedScore < 30) {
        determination = "YES";
      } else if (r.convertedScore >= 60 && maxBiasedScore < 40) {
        determination = "BASICALLY_YES";
      } else {
        determination = "NO";
      }
    } else {
      if (r.convertedScore >= 40) {
        determination = "YES";
      } else if (r.convertedScore >= 30) {
        determination = "TENDENCY";
      } else {
        determination = "NO";
      }
    }

    return {
      code: r.def.code,
      name: r.def.name,
      shortName: r.def.shortName,
      isBalanced: r.def.isBalanced,
      itemCount: r.itemCount,
      rawScore: r.rawScore,
      convertedScore: r.convertedScore,
      determination,
      determinationLabel: DETERMINATION_LABELS[determination],
      summary: r.def.summary,
      traits: r.def.traits,
      dietAdvice: r.def.dietAdvice,
      lifestyleAdvice: r.def.lifestyleAdvice,
      exerciseAdvice: r.def.exerciseAdvice,
      acupointAdvice: r.def.acupointAdvice,
    };
  });

  const balanced = constitutions.find((c) => c.isBalanced)!;
  const confirmedBiased = constitutions
    .filter((c) => !c.isBalanced && c.determination === "YES")
    .sort((a, b) => b.convertedScore - a.convertedScore);
  const tendencyBiased = constitutions
    .filter((c) => !c.isBalanced && c.determination === "TENDENCY")
    .sort((a, b) => b.convertedScore - a.convertedScore);

  const sortedBiased = constitutions
    .filter((c) => !c.isBalanced)
    .sort((a, b) => b.convertedScore - a.convertedScore);

  let primaryConstitution: TcmConstitutionScore;
  let summaryHeadline: string;
  const isBalanced =
    balanced.determination === "YES" ||
    balanced.determination === "BASICALLY_YES";

  if (balanced.determination === "YES") {
    primaryConstitution = balanced;
    summaryHeadline = "平和质（阴阳气血均衡）";
  } else if (balanced.determination === "BASICALLY_YES") {
    primaryConstitution = balanced;
    summaryHeadline =
      tendencyBiased.length > 0
        ? `基本平和质 · 轻度倾向 ${tendencyBiased.slice(0, 2).map((c) => c.name).join("、")}`
        : "基本平和质";
  } else if (confirmedBiased.length > 0) {
    primaryConstitution = confirmedBiased[0];
    const extras = confirmedBiased.slice(1, 3).map((c) => c.name);
    summaryHeadline =
      extras.length > 0
        ? `${primaryConstitution.name}为主 · 兼夹 ${extras.join("、")}`
        : `${primaryConstitution.name}（明显偏颇）`;
  } else if (tendencyBiased.length > 0) {
    primaryConstitution = tendencyBiased[0];
    summaryHeadline = `倾向 ${tendencyBiased.slice(0, 2).map((c) => c.name).join("、")}`;
  } else {
    primaryConstitution = sortedBiased[0];
    summaryHeadline = `平和分偏低 · 相对偏向 ${primaryConstitution.name}`;
  }

  const wellnessSummary = buildTcmWellnessSummary(
    primaryConstitution,
    confirmedBiased,
    tendencyBiased,
    balanced
  );

  let validityWarning: string | null = null;
  if (
    typeof options.durationSeconds === "number" &&
    options.durationSeconds > 0 &&
    options.durationSeconds < 60
  ) {
    validityWarning =
      "本次完成 60 题耗时较短（少于 60 秒），建议结合近一年的真实身体状态从容复测，以获得更准确的体质画像。";
  } else if (rawValues.every((v) => v === rawValues[0]) && rawValues[0] > 1) {
    validityWarning =
      "检测到全部 60 道题目均选择了相同选项，若为连续点击所致，建议重新如实作答。";
  }

  return {
    scaleVersion: scale.version,
    gender,
    constitutions,
    primaryConstitution,
    confirmedBiased,
    tendencyBiased,
    isBalanced,
    summaryHeadline,
    wellnessSummary,
    validityWarning,
    answeredCount: scale.questions.length,
    totalQuestions: scale.questions.length,
  };
}

function buildTcmWellnessSummary(
  primary: TcmConstitutionScore,
  confirmedBiased: TcmConstitutionScore[],
  tendencyBiased: TcmConstitutionScore[],
  balanced: TcmConstitutionScore
): string {
  const lines: string[] = [];
  lines.push("### 体质综合画像");

  if (balanced.determination === "YES") {
    lines.push(
      `您的平和质转化分达到 **${balanced.convertedScore} 分**，且其余 8 种偏颇体质均低于 30 分，属于较为理想的**平和质**。这表明您近期阴阳气血相对调和，脏腑功能平稳，日常只需顺应四时、保持良好作息与均衡饮食即可。`,
      ""
    );
  } else if (balanced.determination === "BASICALLY_YES") {
    lines.push(
      `您的平和质转化分为 **${balanced.convertedScore} 分**，整体基础较好，属于**基本平和质**。同时在 **${tendencyBiased.map((c) => `${c.name}（${c.convertedScore}分）`).join("、")}** 方面存在轻微偏颇倾向，正是中医「治未病」调理的黄金窗口期。`,
      ""
    );
  } else if (confirmedBiased.length > 0) {
    lines.push(
      `本次辨识显示您以 **${primary.name}（${primary.convertedScore} 分）** 为主要偏颇特征${
        confirmedBiased.length > 1
          ? `，并兼夹 **${confirmedBiased
              .slice(1, 3)
              .map((c) => `${c.name}（${c.convertedScore}分）`)
              .join("、")}**`
          : ""
      }。中医体质具有「可调性」，往往与长期的饮食偏嗜、作息熬夜、气候环境及情绪负荷密切相关，通过持续 2–3 个月的温和生活调养多能逐步向平和态回归。`,
      ""
    );
  } else {
    lines.push(
      `您的平和质转化分为 **${balanced.convertedScore} 分**，暂未达到 60 分的平和标准，但各项偏颇体质也未超过 40 分阈值，呈现轻度偏向 **${primary.name}（${primary.convertedScore} 分）** 的亚平衡状态。建议从稳住作息与脾胃养护入手，逐步提升精力底盘。`,
      ""
    );
  }

  lines.push(`### ${primary.name}核心调养方案`);
  lines.push(`- **饮食宜忌**：${primary.dietAdvice}`);
  lines.push(`- **起居调摄**：${primary.lifestyleAdvice}`);
  lines.push(`- **适宜运动**：${primary.exerciseAdvice}`);
  lines.push(`- **穴位保健**：${primary.acupointAdvice}`);

  if (confirmedBiased.length > 1) {
    const second = confirmedBiased[1];
    lines.push(
      "",
      `### 兼夹体质协同提醒（${second.name}）`,
      `由于同时存在 **${second.name}** 特征，在调养主体质时可兼顾：${second.dietAdvice}`
    );
  }

  return lines.join("\n");
}

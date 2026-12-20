import { z } from "zod";

export const PssDimensionSchema = z.enum(["DISTRESS", "COPING"]);
export type PssDimension = z.infer<typeof PssDimensionSchema>;

export const PssQuestionSchema = z.object({
  id: z.number().int().min(1).max(10),
  order: z.number().int().min(1).max(10),
  text: z.string().min(4),
  dimension: PssDimensionSchema,
  reverseScored: z.boolean(),
});

export const PssScaleSchema = z.object({
  scaleId: z.literal("pss-10"),
  version: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  timeframeHint: z.string().min(1),
  disclaimer: z.string().min(10),
  ratingOptions: z
    .array(
      z.object({
        value: z.number().int().min(0).max(4),
        label: z.string().min(1),
        description: z.string().min(1),
      })
    )
    .length(5),
  questions: z.array(PssQuestionSchema).length(10),
});

export type PssScale = z.infer<typeof PssScaleSchema>;

export const PSS_10_SCALE: PssScale = PssScaleSchema.parse({
  scaleId: "pss-10",
  version: "1.0.0",
  title: "日常压力与情绪负荷快测（PSS-10）",
  subtitle: "国际通用知觉压力量表（Perceived Stress Scale）· 10 题 · 2 分钟快测",
  timeframeHint: "请回想「最近一个月（30 天）」内您的真实生活感受",
  disclaimer:
    "本测试基于国际通用的 PSS-10 知觉压力量表，用于快速觉察近一个月的心理压力水平与应对掌控感，仅供日常自我管理参考，不构成任何临床医学诊断。",
  ratingOptions: [
    { value: 0, label: "从不", description: "近一个月基本没发生过" },
    { value: 1, label: "偶尔", description: "极少数时候出现" },
    { value: 2, label: "有时", description: "隔三差五会出现" },
    { value: 3, label: "经常", description: "一周中多次出现" },
    { value: 4, label: "总是", description: "几乎每天都有这种感觉" },
  ],
  questions: [
    {
      id: 1,
      order: 1,
      text: "因为发生了意想不到的事情而感到心烦意乱？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
    {
      id: 2,
      order: 2,
      text: "感到无法控制自己生活中重要的事情？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
    {
      id: 3,
      order: 3,
      text: "感到内心紧张、紧绷和「压力很大」？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
    {
      id: 4,
      order: 4,
      text: "对自己处理个人问题的能力充满信心？",
      dimension: "COPING",
      reverseScored: true,
    },
    {
      id: 5,
      order: 5,
      text: "觉得事情正按照您的意愿顺利发展？",
      dimension: "COPING",
      reverseScored: true,
    },
    {
      id: 6,
      order: 6,
      text: "发现自己无法应付所有必须去做的事情？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
    {
      id: 7,
      order: 7,
      text: "能够妥善控制和处理生活中的烦心事？",
      dimension: "COPING",
      reverseScored: true,
    },
    {
      id: 8,
      order: 8,
      text: "觉得自己对当下生活有着良好的掌控感？",
      dimension: "COPING",
      reverseScored: true,
    },
    {
      id: 9,
      order: 9,
      text: "因为超出自己控制范围的事情而感到生气或烦躁？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
    {
      id: 10,
      order: 10,
      text: "感到困难堆积如山，觉得自己难以克服？",
      dimension: "DISTRESS",
      reverseScored: false,
    },
  ],
});

export type PssStressLevel = "LOW" | "MODERATE" | "HIGH";

export interface PssScoringResult {
  scaleVersion: string;
  totalScore: number; // 0 - 40
  maxScore: number; // 40
  distressScore: number; // 0 - 24 (越高压力/失控感越强)
  copingScore: number; // 0 - 16 (正向掌控感得分，越高越好)
  copingDeficitScore: number; // 0 - 16 (计入总分的反向压力分)
  level: PssStressLevel;
  levelLabel: string;
  headline: string;
  summaryText: string;
  actionTips: string[];
}

export const PSS_LEVEL_LABELS: Record<PssStressLevel, string> = {
  LOW: "低压力水平",
  MODERATE: "中等压力水平",
  HIGH: "高压力负荷",
};

export function calculatePss10Score(
  answers: Record<number | string, number>,
  scale: PssScale = PSS_10_SCALE
): PssScoringResult {
  const missing: number[] = [];
  let distressScore = 0;
  let copingScore = 0;
  let copingDeficitScore = 0;

  for (const q of scale.questions) {
    const raw = answers[q.id] ?? answers[String(q.id)];
    if (raw === undefined || raw === null) {
      missing.push(q.id);
      continue;
    }
    if (!Number.isInteger(raw) || raw < 0 || raw > 4) {
      throw new Error(`第 ${q.id} 题评分无效，必须为 0–4 之间的整数`);
    }

    if (q.reverseScored) {
      copingScore += raw;
      copingDeficitScore += 4 - raw;
    } else {
      distressScore += raw;
    }
  }

  if (missing.length > 0) {
    throw new Error(`还有 ${missing.length} 道题未作答，无法计算压力总分`);
  }

  const totalScore = distressScore + copingDeficitScore;
  let level: PssStressLevel;
  let headline: string;
  let summaryText: string;
  let actionTips: string[];

  if (totalScore <= 13) {
    level = "LOW";
    headline = "压力状态平稳 · 具备良好生活掌控感";
    summaryText =
      "您近一个月的知觉压力处于较低水平，说明当前生活与工作的负荷在您的承受与调节能力之内。继续保持规律作息与自我放松习惯，就是最好的心理防护网。";
    actionTips = [
      "保持当前有效的解压方式（如运动、阅读、与亲友交流），将其固定为每周例行仪式。",
      "可每隔 1 个月复测一次，提前捕捉压力悄然攀升的早期信号。",
      "若近期伴有躯体疲惫，也可结合「中医九种体质辨识」了解身体底盘状态。",
    ];
  } else if (totalScore <= 26) {
    level = "MODERATE";
    headline = "中等压力负荷 · 建议主动留出恢复窗口";
    summaryText =
      "您近一个月承受着中等程度的压力，偶尔会出现日程紧绷、精力透支或情绪易躁的信号。这在快节奏生活中十分常见，通过微调优先级与建立每日「下班缓冲仪式」通常能显著缓解。";
    actionTips = [
      "尝试「三件事法则」：每天只锁定 3 件最核心的必做项，把非紧急事项主动延后或拆小，降低失控感。",
      "每天安排 15 分钟无屏幕放松（4-7-8 深呼吸、快走或温水淋浴），帮助交感神经从紧绷态降档。",
      "若同时伴随明显情绪低落或睡眠不佳，建议进一步完成「SCL-90 多维度心理自评」做全面觉察。",
    ];
  } else {
    level = "HIGH";
    headline = "高压力超载信号 · 请优先为自己减负与寻求支持";
    summaryText =
      "您近一个月的压力感知显著偏高，内在应对资源正处于高消耗状态。长期高压容易引发睡眠障碍、注意力下降与躯体不适，请允许自己暂停「硬扛」，主动缩减非必要负担并向信任的人倾诉。";
    actionTips = [
      "立刻识别并暂时搁置 1–2 件消耗您最多精力但并非生死攸关的事务，给自己腾出喘息空间。",
      "优先守住睡眠底线（固定入睡时间、睡前远离工作消息），睡眠是修复大脑抗压系统的第一优先级。",
      "如果高压与无力感已持续超过 2 周，强烈建议进一步做「SCL-90 多维度自评」或预约专业心理咨询师聊一聊。",
    ];
  }

  return {
    scaleVersion: scale.version,
    totalScore,
    maxScore: 40,
    distressScore,
    copingScore,
    copingDeficitScore,
    level,
    levelLabel: PSS_LEVEL_LABELS[level],
    headline,
    summaryText,
    actionTips,
  };
}

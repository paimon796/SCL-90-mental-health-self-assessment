import type { ScoringResult } from "@/lib/scoring-engine";

export interface InsightGenerationOutput {
  content: string;
  provider: "llm" | "rule-fallback";
}

export function buildClinicalInsightSystemPrompt(): string {
  return [
    "你是一位温和、共情、具备心理科普素养的心理健康支持助手，正在为用户解读一份参考 SCL-90 症状自评量表的自评结果。",
    "你必须严格遵守以下安全与沟通准则：",
    "1. 严禁做出任何临床医学诊断（禁止使用「您患有抑郁症」「确诊为焦虑障碍」等措辞），严禁推荐任何处方药物或剂量。",
    "2. 语气温和、尊重、去病理化，将较高分维度描述为「近期可能承受了较多情绪负荷或压力信号」，而非个人缺陷。",
    "3. 使用清晰的 Markdown 分节结构，总字数控制在 450–650 字之间：",
    "   - ### 整体情绪状态画像",
    "   - ### 重点关注维度解读",
    "   - ### 3 条可落地的日常温和调适建议",
    "   - ### 何时建议寻求专业支持",
    "4. 如果数据中提示存在危机预警条目，必须在开头以最温暖、不带说教的语气提醒用户：你并不孤单，请立刻联系信任的亲友或拨打 24 小时心理援助热线（如全国统一心理援助热线 12356 或希望 24 热线 400-161-9995）。",
  ].join("\n");
}

export function buildInsightUserPrompt(result: ScoringResult): string {
  const sortedFactors = [...result.factorScores].sort(
    (a, b) => b.meanScore - a.meanScore
  );
  const factorSummary = sortedFactors
    .map(
      (f) =>
        `- ${f.name}(${f.code}): 均分 ${f.meanScore.toFixed(2)}（常模参考 ${f.normMean.toFixed(2)}，判定：${f.levelLabel}）`
    )
    .join("\n");

  return [
    "以下是一位用户的多维度心理健康自评汇总数据（仅供非医疗科普解读）：",
    `- 总分：${result.totalScore}（参考线 160）`,
    `- 总均分 (GSI)：${result.gsi.toFixed(2)}`,
    `- 阳性项目数：${result.positiveCount} / 90（参考线 43）`,
    `- 阳性症状均分 (PSDI)：${result.psdi.toFixed(2)}`,
    `- 总体筛查等级：${result.overallLevelLabel}（${result.isScreenPositive ? "触发关注参考线" : "处于常规范围"}）`,
    `- 危机条目高分预警：${result.hasCrisisAlert ? "是（请务必优先温和提醒寻求专业支持与援助热线）" : "否"}`,
    "",
    "10 个维度得分（按均分从高到低排列）：",
    factorSummary,
    "",
    "请基于上述数据，为用户撰写一份温和、结构清晰、富有支持感的解读与日常自我关怀建议。",
  ].join("\n");
}

export function generateRuleBasedInsight(result: ScoringResult): string {
  const sorted = [...result.factorScores].sort(
    (a, b) => b.meanScore - a.meanScore
  );
  const elevated = sorted.filter((f) => f.isPositive);
  const topFocus = elevated.length > 0 ? elevated.slice(0, 3) : sorted.slice(0, 2);

  const lines: string[] = [];

  if (result.hasCrisisAlert) {
    lines.push(
      "> **温暖提醒**：注意到您在涉及生命意义或极端低落的相关题目中选择了较高的分值。此刻您可能正承受着很沉重的痛苦，但请相信您不需要独自扛下这一切。建议尽快向信任的家人、朋友倾诉，或立即拨打全国心理援助热线 **12356** / 希望 24 热线 **400-161-9995**，随时都有专业人员愿意倾听和陪伴您。",
      ""
    );
  }

  lines.push("### 整体情绪状态画像");
  if (!result.isScreenPositive) {
    lines.push(
      `您本次自评总分为 **${result.totalScore}** 分，总均分（GSI）为 **${result.gsi.toFixed(2)}**，阳性项目数为 **${result.positiveCount}** 项。整体来看，您近一周的心理状态处于相对平稳的常规范围，具备良好的情绪调节与压力承接能力。偶尔出现轻微的波动（如短暂疲惫或小烦恼）都是日常生活中的自然反应，保持现有的生活节律与自我照顾习惯即可。`,
      ""
    );
  } else if (result.overallLevel === "MILD") {
    lines.push(
      `您本次自评总分为 **${result.totalScore}** 分，总均分为 **${result.gsi.toFixed(2)}**，共有 **${result.positiveCount}** 项感受在近一周带来了一定程度的困扰。整体呈现出**轻度压力负荷**信号——这并不意味着“生病”，而更像是身心在提醒您：近期可能积累了较多未消化的疲惫、思虑或情绪张力，需要给自己留出喘息与恢复的空间。`,
      ""
    );
  } else if (result.overallLevel === "MODERATE") {
    lines.push(
      `您本次自评总分为 **${result.totalScore}** 分，总均分为 **${result.gsi.toFixed(2)}**，阳性症状均分（PSDI）达到 **${result.psdi.toFixed(2)}**。数据显示您近一周在部分维度承受了**中度水平的情绪或躯体压力**。能够停下来认真完成这份 90 题的自评，本身就是您关爱自己、正视内心信号的重要一步。`,
      ""
    );
  } else {
    lines.push(
      `您本次自评总分为 **${result.totalScore}** 分，总均分为 **${result.gsi.toFixed(2)}**，阳性症状均分（PSDI）达到 **${result.psdi.toFixed(2)}**。结果提示您近一周正经历**较为显著的身心困扰**，内在能量消耗较大。请先允许自己放慢脚步、降低对自己的严苛要求，并认真考虑借助外部专业支持来分担这份压力。`,
      ""
    );
  }

  lines.push("### 重点关注维度解读");
  if (elevated.length === 0) {
    lines.push(
      `您的 10 个核心维度均分均低于 2.0 参考线，整体均衡。相对而言，**${topFocus[0].name}**（${topFocus[0].meanScore.toFixed(2)}）与**${topFocus[1].name}**（${topFocus[1].meanScore.toFixed(2)}）略高于其他维度，可作为日常压力预警的“晴雨表”稍加留意。`,
      ""
    );
  } else {
    for (const f of topFocus) {
      lines.push(
        `- **${f.name}（均分 ${f.meanScore.toFixed(2)} · ${f.levelLabel}）**：${f.description}`
      );
    }
    lines.push("");
  }

  lines.push("### 3 条可落地的日常温和调适建议");
  const tips = topFocus.map((f) => f.selfCareTip);
  const fallbackTips = [
    "每天预留 15 分钟不被打扰的「低刺激空白时间」，离开手机屏幕，散步、拉伸或安静听一段舒缓音乐。",
    "尝试用「情绪日记」在睡前写下 3 件今天真实发生的小事与当下感受，把盘旋在脑海中的思绪外化到纸面。",
    "稳住基础生理节律：固定起床时间、减少下午 3 点后的咖啡因摄入，规律饮食与睡眠是情绪恢复的底座。",
  ];

  const finalTips = [...tips, ...fallbackTips].slice(0, 3);
  finalTips.forEach((tip, idx) => {
    lines.push(`${idx + 1}. ${tip}`);
  });
  lines.push("");

  lines.push("### 何时建议寻求专业支持");
  if (result.overallLevel === "MODERATE" || result.overallLevel === "SEVERE" || result.hasCrisisAlert) {
    lines.push(
      "由于您本次在部分维度的自评负荷较高，若上述不适感受已持续 **2 周以上**，或明显影响到您的睡眠、工作学习效率与人际关系，**强烈建议您预约正规医院精神心理科或寻求注册心理咨询师进行一次面对面的专业评估**。寻求专业帮助就像感冒去看医生一样自然，是负责任且勇敢的选择。"
    );
  } else {
    lines.push(
      "自评结果反映的是您近一周的阶段性状态。建议您在 **2–4 周后** 再次进行自评以观察趋势变化；如果期间感到情绪持续低落、焦虑加重或睡眠长期受损，也欢迎随时向专业心理咨询师或医院心理科寻求支持。"
    );
  }

  return lines.join("\n");
}

export async function generateAiInsight(
  result: ScoringResult
): Promise<InsightGenerationOutput> {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey) {
    return {
      content: generateRuleBasedInsight(result),
      provider: "rule-fallback",
    };
  }

  const baseUrl = (
    process.env.AI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const model = process.env.AI_MODEL?.trim() || "gpt-4o-mini";

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.65,
        messages: [
          { role: "system", content: buildClinicalInsightSystemPrompt() },
          { role: "user", content: buildInsightUserPrompt(result) },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      throw new Error(`LLM HTTP ${response.status}`);
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error("Empty LLM response");
    }

    return { content, provider: "llm" };
  } catch {
    return {
      content: generateRuleBasedInsight(result),
      provider: "rule-fallback",
    };
  }
}

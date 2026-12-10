import { describe, it, expect } from "vitest";
import { calculateScl90Score } from "@/lib/scoring-engine";
import { generateRuleBasedInsight } from "@/lib/ai-insight";

function buildUniformAnswers(score: number): Record<number, number> {
  const answers: Record<number, number> = {};
  for (let i = 1; i <= 90; i++) {
    answers[i] = score;
  }
  return answers;
}

describe("AI 温和建议解读本地常模规则引擎", () => {
  it("正常状态报告应输出结构化温和建议，不包含诊断性字眼", () => {
    const scoring = calculateScl90Score(buildUniformAnswers(1), {
      durationSeconds: 260,
    });
    const text = generateRuleBasedInsight(scoring);

    expect(text).toContain("### 整体情绪状态画像");
    expect(text).toContain("### 重点关注维度解读");
    expect(text).toContain("### 3 条可落地的日常温和调适建议");
    expect(text).toContain("### 何时建议寻求专业支持");
    expect(text).not.toContain("确诊");
    expect(text).not.toContain("12356");
  });

  it("触发危机条目（如 Q15 >= 3）时必须置顶展示 24 小时心理援助热线", () => {
    const answers = buildUniformAnswers(1);
    answers[15] = 4;
    const scoring = calculateScl90Score(answers, { durationSeconds: 260 });
    const text = generateRuleBasedInsight(scoring);

    expect(scoring.hasCrisisAlert).toBe(true);
    expect(text).toContain("12356");
    expect(text).toContain("400-161-9995");
  });
});

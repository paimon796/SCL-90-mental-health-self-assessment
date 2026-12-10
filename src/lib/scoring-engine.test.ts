import { describe, it, expect } from "vitest";
import { getScl90Scale } from "@/lib/scale-loader";
import { calculateScl90Score } from "@/lib/scoring-engine";

function buildUniformAnswers(score: number): Record<number, number> {
  const answers: Record<number, number> = {};
  for (let i = 1; i <= 90; i++) {
    answers[i] = score;
  }
  return answers;
}

describe("SCL-90 标准化题库与计分引擎", () => {
  it("题库应包含 90 道不重复题目并精确映射至 10 个核心维度", () => {
    const scale = getScl90Scale();
    expect(scale.questions).toHaveLength(90);
    expect(scale.factors).toHaveLength(10);

    const counts: Record<string, number> = {};
    for (const q of scale.questions) {
      counts[q.factorCode] = (counts[q.factorCode] ?? 0) + 1;
    }

    expect(counts).toEqual({
      SOM: 12,
      OC: 10,
      INT: 9,
      DEP: 13,
      ANX: 10,
      HOS: 6,
      PHOB: 7,
      PAR: 6,
      PSY: 10,
      ADD: 7,
    });
  });

  it("全选 1 分（无症状）：总分=90, GSI=1.00, 阴性=90, 阳性=0, PSDI=0, 非阳性筛查", () => {
    const result = calculateScl90Score(buildUniformAnswers(1), {
      durationSeconds: 300,
    });

    expect(result.totalScore).toBe(90);
    expect(result.gsi).toBe(1);
    expect(result.negativeCount).toBe(90);
    expect(result.positiveCount).toBe(0);
    expect(result.psdi).toBe(0);
    expect(result.isScreenPositive).toBe(false);
    expect(result.hasCrisisAlert).toBe(false);
    expect(result.overallLevel).toBe("NORMAL");
    expect(result.validityWarning).toBeNull();
  });

  it("全选 5 分（极重度）：总分=450, GSI=5.00, 阴性=0, 阳性=90, PSDI=5.00, 触发危机预警", () => {
    const result = calculateScl90Score(buildUniformAnswers(5), {
      durationSeconds: 300,
    });

    expect(result.totalScore).toBe(450);
    expect(result.gsi).toBe(5);
    expect(result.negativeCount).toBe(0);
    expect(result.positiveCount).toBe(90);
    expect(result.psdi).toBe(5);
    expect(result.isScreenPositive).toBe(true);
    expect(result.hasCrisisAlert).toBe(true);
    expect(result.crisisQuestionIds).toEqual([15, 59]);
    expect(result.overallLevel).toBe("SEVERE");
    expect(result.validityWarning).not.toBeNull();
  });

  it("混合作答：精确验证 PSDI 与单一维度（焦虑 ANX）升高计算", () => {
    const answers = buildUniformAnswers(1);
    // 将焦虑维度 10 题全部设为 3 分，其余 80 题为 1 分
    const anxIds = [2, 17, 23, 33, 39, 57, 72, 78, 80, 86];
    for (const id of anxIds) {
      answers[id] = 3;
    }

    const result = calculateScl90Score(answers, { durationSeconds: 240 });
    // 总分 = 80*1 + 10*3 = 110
    expect(result.totalScore).toBe(110);
    expect(result.gsi).toBe(1.22);
    expect(result.negativeCount).toBe(80);
    expect(result.positiveCount).toBe(10);
    // PSDI = (110 - 80) / 10 = 3.00
    expect(result.psdi).toBe(3);
    expect(result.isScreenPositive).toBe(true);
    expect(result.overallLevel).toBe("MODERATE");

    const anx = result.factorScores.find((f) => f.code === "ANX");
    expect(anx?.meanScore).toBe(3);
    expect(anx?.level).toBe("MODERATE");
    expect(anx?.isPositive).toBe(true);

    const som = result.factorScores.find((f) => f.code === "SOM");
    expect(som?.meanScore).toBe(1);
    expect(som?.isPositive).toBe(false);
  });

  it("作答耗时少于 90 秒时应返回温和的有效性提示", () => {
    const answers = buildUniformAnswers(1);
    answers[1] = 2;
    const result = calculateScl90Score(answers, { durationSeconds: 45 });
    expect(result.validityWarning).toContain("耗时较短");
  });

  it("存在未作答题目或非法分值时应抛出明确错误", () => {
    const incomplete = buildUniformAnswers(1);
    delete incomplete[42];
    expect(() => calculateScl90Score(incomplete)).toThrow(/未作答/);

    const invalid = buildUniformAnswers(1);
    invalid[10] = 6;
    expect(() => calculateScl90Score(invalid)).toThrow(/评分无效/);
  });
});

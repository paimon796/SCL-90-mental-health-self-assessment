import { describe, it, expect } from "vitest";
import { getTcmScale } from "@/lib/tcm-loader";
import { calculateTcmConstitution } from "@/lib/tcm-scoring-engine";

function buildBalancedAnswers(): Record<number, number> {
  const answers: Record<number, number> = {};
  for (let i = 1; i <= 60; i++) {
    answers[i] = 1; // 全部偏颇症状为“没有”
  }
  answers[1] = 5; // 精力充沛：总是
  answers[2] = 5; // 适应环境：总是
  return answers;
}

describe("中医九种体质辨识（ZYYXH/T157-2009）计分引擎", () => {
  it("题库应包含 60 道不重复题目与 9 种标准体质映射", () => {
    const scale = getTcmScale();
    expect(scale.questions).toHaveLength(60);
    expect(scale.constitutions).toHaveLength(9);

    const mapCounts = Object.fromEntries(
      scale.constitutions.map((c) => [c.code, c.questionMappings.length])
    );
    expect(mapCounts).toEqual({
      PHZ: 8,
      QXZ: 8,
      YANGXZ: 7,
      YINXZ: 8,
      TSZ: 8,
      SRZ: 6,
      XYZ: 7,
      QYZ: 7,
      TBZ: 7,
    });
  });

  it("理想平和态：平和质转化分=100、其余 8 项=0，应判定为「平和质」", () => {
    const result = calculateTcmConstitution(buildBalancedAnswers(), {
      gender: "female",
      durationSeconds: 200,
    });

    const phz = result.constitutions.find((c) => c.code === "PHZ");
    expect(phz?.convertedScore).toBe(100);
    expect(phz?.determination).toBe("YES");
    expect(result.isBalanced).toBe(true);
    expect(result.primaryConstitution.code).toBe("PHZ");
    expect(result.confirmedBiased).toHaveLength(0);
    expect(result.validityWarning).toBeNull();
  });

  it("基本平和质：平和质 >= 60 且存在 30–39 分偏颇倾向但无 >= 40 项", () => {
    const answers = buildBalancedAnswers();
    // 痰湿质 8 题（26–33）：让其中 5 题得 3 分，3 题得 1 分 => 原始分 = 18 => (18-8)/32 * 100 = 31.25 -> 31.3
    for (let id = 26; id <= 30; id++) {
      answers[id] = 3;
    }

    const result = calculateTcmConstitution(answers, { durationSeconds: 180 });
    const phz = result.constitutions.find((c) => c.code === "PHZ");
    const tsz = result.constitutions.find((c) => c.code === "TSZ");

    expect(tsz?.convertedScore).toBe(31.3);
    expect(tsz?.determination).toBe("TENDENCY");
    expect(phz?.determination).toBe("BASICALLY_YES");
    expect(result.isBalanced).toBe(true);
  });

  it("兼夹偏颇体质：阳虚质与气虚质均 >= 40 分时，应准确识别主体质与兼夹体质", () => {
    const answers = buildBalancedAnswers();
    // 阳虚质：Q8, Q12–Q17 全部设为 4 分 => 原始分=28 => (28-7)/28*100 = 75
    answers[8] = 4;
    for (let id = 12; id <= 17; id++) {
      answers[id] = 4;
    }
    // 气虚质其余题目设为 3 分 => Q4..Q11: 7*3 + 4 = 25 => (25-8)/32*100 = 53.1
    for (const id of [4, 5, 6, 7, 9, 10, 11]) {
      answers[id] = 3;
    }

    const result = calculateTcmConstitution(answers, {
      gender: "male",
      durationSeconds: 220,
    });

    expect(result.isBalanced).toBe(false);
    expect(result.primaryConstitution.code).toBe("YANGXZ");
    expect(result.primaryConstitution.convertedScore).toBe(75);
    expect(result.confirmedBiased.map((c) => c.code)).toEqual([
      "YANGXZ",
      "QXZ",
    ]);
    expect(result.wellnessSummary).toContain("阳虚质核心调养方案");
    expect(result.wellnessSummary).toContain("兼夹体质协同提醒（气虚质）");
  });

  it("缺题或超范围评分时应抛出明确错误", () => {
    const incomplete = buildBalancedAnswers();
    delete incomplete[39];
    expect(() => calculateTcmConstitution(incomplete)).toThrow(/未作答/);

    const invalid = buildBalancedAnswers();
    invalid[1] = 0;
    expect(() => calculateTcmConstitution(invalid)).toThrow(/评分无效/);
  });
});

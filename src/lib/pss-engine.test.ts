import { describe, it, expect } from "vitest";
import { calculatePss10Score } from "@/lib/pss-engine";

describe("PSS-10 知觉压力自评引擎", () => {
  it("最低压力：正向题全 0、反向题（4,5,7,8）全 4 => 总分 0（低压力）", () => {
    const answers: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 4,
      5: 4,
      6: 0,
      7: 4,
      8: 4,
      9: 0,
      10: 0,
    };
    const res = calculatePss10Score(answers);
    expect(res.totalScore).toBe(0);
    expect(res.distressScore).toBe(0);
    expect(res.copingScore).toBe(16);
    expect(res.level).toBe("LOW");
  });

  it("中等压力：全部选 2 => 总分 20（中等压力）", () => {
    const answers: Record<number, number> = {};
    for (let i = 1; i <= 10; i++) answers[i] = 2;
    const res = calculatePss10Score(answers);
    expect(res.totalScore).toBe(20);
    expect(res.level).toBe("MODERATE");
  });

  it("最高压力：正向题全 4、反向题全 0 => 总分 40（高压力负荷）", () => {
    const answers: Record<number, number> = {
      1: 4,
      2: 4,
      3: 4,
      4: 0,
      5: 0,
      6: 4,
      7: 0,
      8: 0,
      9: 4,
      10: 4,
    };
    const res = calculatePss10Score(answers);
    expect(res.totalScore).toBe(40);
    expect(res.distressScore).toBe(24);
    expect(res.copingScore).toBe(0);
    expect(res.level).toBe("HIGH");
  });
});

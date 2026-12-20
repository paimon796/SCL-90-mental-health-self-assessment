import { describe, it, expect } from "vitest";
import { computeSmartSlices } from "@/lib/export-pdf";

describe("PDF 智能区块分页算法", () => {
  it("内容未超过一页时只生成单页", () => {
    const slices = computeSmartSlices(1800, 2200, [{ top: 0, bottom: 1800 }], 12, 32);
    expect(slices).toEqual([{ start: 0, end: 1800 }]);
  });

  it("当底部卡片跨越分页线时，应整块顺延至下一页而不拦腰截断", () => {
    const blocks = [
      { top: 0, bottom: 300 },
      { top: 340, bottom: 1100 },
      { top: 1140, bottom: 1800 },
      { top: 1840, bottom: 2350 }, // 跨越 pageMaxPx=2200
    ];
    const slices = computeSmartSlices(2400, 2200, blocks, 12, 32);

    expect(slices).toHaveLength(2);
    // 第一页在跨越卡片上方留白处断开（1840 - 12 = 1828）
    expect(slices[0]).toEqual({ start: 0, end: 1828 });
    // 第二页完整包含最后一张卡片（1828 到 2400）
    expect(slices[1]).toEqual({ start: 1828, end: 2400 });
  });

  it("末尾仅有极小空白尾巴时不应生成多余空页", () => {
    const blocks = [
      { top: 0, bottom: 1000 },
      { top: 1020, bottom: 2190 },
    ];
    const slices = computeSmartSlices(2210, 2200, blocks, 12, 32);
    expect(slices).toEqual([{ start: 0, end: 2200 }]);
  });
});

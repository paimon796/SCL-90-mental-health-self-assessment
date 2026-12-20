"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  Leaf,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Utensils,
  Moon,
  Footprints,
  HandHeart,
} from "lucide-react";
import type { StoredTcmReport } from "@/lib/hub-reports";
import type { TcmDetermination } from "@/lib/tcm-scoring-engine";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { TcmReportCharts } from "@/components/TcmReportCharts";
import { AiInsightPanel } from "@/components/AiInsightPanel";
import { ReportExportActions } from "@/components/ReportExportActions";
import { formatDateTime, formatDuration } from "@/lib/utils";

const BADGE_STYLE: Record<TcmDetermination, string> = {
  YES: "bg-orange-50 text-orange-800 border-orange-200",
  BASICALLY_YES: "bg-emerald-50 text-emerald-800 border-emerald-200",
  TENDENCY: "bg-amber-50 text-amber-800 border-amber-200",
  NO: "bg-slate-50 text-slate-600 border-slate-200",
};

export function TcmReportView({ report }: { report: StoredTcmReport }) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(
    report.primaryConstitution.code
  );
  const primary = report.primaryConstitution;
  const balanced = report.constitutions.find((c) => c.isBalanced)!;
  const dateStamp = report.completedAt.slice(0, 10);

  return (
    <main className="mx-auto max-w-5xl">
      <div
        ref={reportRef}
        className="space-y-6 bg-[#f7faf8] px-4 py-7 sm:px-6 sm:py-10"
      >
      {/* 顶部标题 */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#c3dfc0] bg-[#eef6ea] px-3 py-0.5 text-xs font-semibold text-[#2f5d38]">
              <Leaf className="h-3.5 w-3.5" />
              {report.summaryHeadline}
            </span>
            <span className="text-xs text-[#5c746e]">
              辨识时间：{formatDateTime(report.completedAt)} · 用时{" "}
              {formatDuration(report.durationSeconds)}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b26] sm:text-3xl">
            中医九种体质辨识报告
          </h1>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <ReportExportActions
            targetRef={reportRef}
            filename={`中医体质辨识报告_${dateStamp}.pdf`}
          />
          <Link
            href="/tcm/assessment/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b7245] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2f5d38]"
          >
            <RotateCcw className="h-4 w-4" />
            重新辨识
          </Link>
        </div>
      </div>

      <DisclaimerBanner variant="tcm" />

      {report.validityWarning && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3.5 text-sm text-sky-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
          <p>{report.validityWarning}</p>
        </div>
      )}

      {/* 核心体质结论卡片 */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#cfe0cf] bg-white p-5">
          <div className="text-xs text-[#5c746e]">主导辨识体质</div>
          <div className="mt-2 text-2xl font-bold text-[#2f5d38]">
            {primary.name}
          </div>
          <div className="mt-1 text-xs text-[#5c746e]">
            转化分 <strong>{primary.convertedScore}</strong> 分 ·{" "}
            {primary.determination === "NO"
              ? "相对偏向（未达偏颇阈值）"
              : `判定：${primary.determinationLabel}`}
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
          <div className="text-xs text-[#5c746e]">平和质均衡分</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#172b26]">
              {balanced.convertedScore}
            </span>
            <span className="text-xs text-[#6d847e]">/ 100 分</span>
          </div>
          <div className="mt-1 text-xs text-[#5c746e]">
            国标平和参考线：≥ 60 分
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
          <div className="text-xs text-[#5c746e]">兼夹与倾向体质</div>
          <div className="mt-2 text-sm font-semibold leading-snug text-[#172b26]">
            {report.confirmedBiased.length > 1
              ? `兼夹：${report.confirmedBiased
                  .slice(1)
                  .map((c) => c.name)
                  .join("、")}`
              : report.tendencyBiased.length > 0
                ? `倾向：${report.tendencyBiased.map((c) => c.name).join("、")}`
                : "暂无明显兼夹偏颇"}
          </div>
          <div className="mt-1 text-xs text-[#5c746e]">
            明显偏颇 {report.confirmedBiased.length} 项 · 倾向{" "}
            {report.tendencyBiased.length} 项
          </div>
        </div>
      </section>

      {/* 可视化图表 */}
      <TcmReportCharts constitutions={report.constitutions} />

      {/* 四大中医调养卡片 */}
      <section className="print-break-avoid space-y-3">
        <h3 className="text-base font-bold text-[#172b26]">
          针对「{primary.name}」的日常四大温和调养方向
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2f5d38]">
              <Utensils className="h-4 w-4" />
              饮食宜忌
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#3a544e]">
              {primary.dietAdvice}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2f5d38]">
              <Moon className="h-4 w-4" />
              起居作息
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#3a544e]">
              {primary.lifestyleAdvice}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2f5d38]">
              <Footprints className="h-4 w-4" />
              适宜运动
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#3a544e]">
              {primary.exerciseAdvice}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dce7e3] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2f5d38]">
              <HandHeart className="h-4 w-4" />
              常用保健穴位
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#3a544e]">
              {primary.acupointAdvice}
            </p>
          </div>
        </div>
      </section>

      {/* 综合温和解读 */}
      <AiInsightPanel
        initialText={report.wellnessSummary}
        title="中医体质温和调养解读"
        subtitle="基于您的九种体质转化分生成的非诊断性日常养生参考"
        badgeText="国标九体质判定引擎 · 零上传隐私保护"
      />

      {/* 9 种体质全部转化分明细 */}
      <section className="rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172b26]">
            九种体质得分与特征明细
          </h3>
          <p className="text-xs text-[#5c746e]">
            点击任意体质行可展开查看常见身体表现与调养建议
          </p>
        </div>

        <div className="divide-y divide-[#ebf2ef]">
          {report.constitutions.map((c) => {
            const isOpen = expandedCode === c.code;
            const badgeClass =
              c.isBalanced && c.determination === "YES"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : BADGE_STYLE[c.determination];
            return (
              <div key={c.code} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setExpandedCode(isOpen ? null : c.code)}
                  className="flex w-full flex-col gap-2 text-left sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2 sm:w-44">
                    <span className="text-sm font-semibold text-[#172b26]">
                      {c.name}
                    </span>
                    <span className="text-[11px] text-[#758d86]">
                      ({c.itemCount}题)
                    </span>
                  </div>

                  <div className="flex flex-1 items-center gap-3 sm:px-4">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#edf4f1]">
                      <div
                        className={`h-full rounded-full ${
                          c.isBalanced
                            ? "bg-[#2e7d52]"
                            : c.convertedScore >= 40
                              ? "bg-orange-500"
                              : c.convertedScore >= 30
                                ? "bg-amber-500"
                                : "bg-[#568f78]"
                        }`}
                        style={{ width: `${Math.min(100, c.convertedScore)}%` }}
                      />
                    </div>
                    <span className="w-14 text-right text-sm font-bold text-[#172b26]">
                      {c.convertedScore.toFixed(1)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:w-40 sm:justify-end">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                    >
                      {c.determinationLabel}
                    </span>
                    <span className="no-print text-[#758d86]">
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-3 space-y-1.5 rounded-2xl bg-[#f7faf8] p-4 text-xs leading-relaxed text-[#3a544e]">
                    <p>
                      <strong className="text-[#172b26]">体质概述：</strong>
                      {c.summary}
                    </p>
                    <p>
                      <strong className="text-[#172b26]">常见表现：</strong>
                      {c.traits}
                    </p>
                    <p>
                      <strong className="text-[#2f5d38]">饮食调养：</strong>
                      {c.dietAdvice}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="pt-2">
        <DisclaimerBanner compact variant="tcm" />
      </footer>
      </div>
    </main>
  );
}

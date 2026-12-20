"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  PhoneCall,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  History,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import type { SeverityLevel } from "@/lib/scoring-engine";
import { getLocalReports, type StoredReport } from "@/lib/local-reports";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { ReportCharts } from "@/components/ReportCharts";
import { AiInsightPanel } from "@/components/AiInsightPanel";
import { ReportExportActions } from "@/components/ReportExportActions";
import { formatDateTime, formatDuration } from "@/lib/utils";

const LEVEL_BADGE_STYLE: Record<SeverityLevel, string> = {
  NORMAL: "bg-emerald-50 text-emerald-800 border-emerald-200",
  MILD: "bg-amber-50 text-amber-800 border-amber-200",
  MODERATE: "bg-orange-50 text-orange-800 border-orange-200",
  SEVERE: "bg-rose-50 text-rose-800 border-rose-200",
};

export function ReportView({ report }: { report: StoredReport }) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [history, setHistory] = useState<StoredReport[]>([]);
  const dateStamp = report.completedAt.slice(0, 10);

  useEffect(() => {
    setHistory(getLocalReports());
  }, []);

  const trendData = [...history]
    .reverse()
    .map((item, idx) => ({
      label: `第 ${idx + 1} 次`,
      date: formatDateTime(item.createdAt).slice(5, 16),
      gsi: item.gsi,
      totalScore: item.totalScore,
    }));

  return (
    <main className="mx-auto max-w-5xl">
      <div
        ref={reportRef}
        className="space-y-6 bg-[#f7faf8] px-4 py-7 sm:px-6 sm:py-10"
      >
      {/* 顶部报告标题与快捷操作 */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${LEVEL_BADGE_STYLE[report.overallLevel]}`}
            >
              综合状态参考：{report.overallLevelLabel}
            </span>
            <span className="text-xs text-[#5c746e]">
              测评时间：{formatDateTime(report.completedAt)} · 用时{" "}
              {formatDuration(report.durationSeconds)}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b26] sm:text-3xl">
            多维度心理健康自评报告
          </h1>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <ReportExportActions
            targetRef={reportRef}
            filename={`心理健康自评报告_${dateStamp}.pdf`}
          />
          <Link
            href="/assessment/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#216359]"
          >
            <RotateCcw className="h-4 w-4" />
            再次自评
          </Link>
        </div>
      </div>

      {/* 显著非医疗诊断免责声明（顶部固定） */}
      <DisclaimerBanner variant="scl90" />

      {/* 危机援助热线卡片（条件置顶） */}
      {report.hasCrisisAlert && (
        <section
          role="alert"
          className="rounded-3xl border border-rose-300 bg-rose-50 p-5 text-rose-950 shadow-xs sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
              <PhoneCall className="h-5 w-5" />
            </span>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-rose-900">
                您并不孤单 · 24 小时免费心理支持热线随时为您守候
              </h2>
              <p className="text-sm leading-relaxed text-rose-900/90">
                系统注意到您在涉及极端低落或生命意义的相关题项上选择了较高分值。当痛苦超出独自承受的范围时，向外伸出手是最勇敢的选择。请立即联系信任的亲友，或拨打以下免费专业援助热线：
              </p>
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                <div className="rounded-2xl border border-rose-200 bg-white px-4 py-3">
                  <div className="text-xs text-rose-700">
                    全国统一心理援助热线（卫健委）
                  </div>
                  <div className="mt-0.5 text-lg font-bold tracking-wide text-rose-900">
                    12356
                  </div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-white px-4 py-3">
                  <div className="text-xs text-rose-700">
                    希望 24 热线（生命危机干预）
                  </div>
                  <div className="mt-0.5 text-lg font-bold tracking-wide text-rose-900">
                    400-161-9995
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 作答有效性提示 */}
      {report.validityWarning && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3.5 text-sm text-sky-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
          <p>{report.validityWarning}</p>
        </div>
      )}

      {/* 核心指标 KPI 卡片 */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#dce7e3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5c746e]">
            <span>量表总分</span>
            <span title="90 题得分总和，范围 90–450，中国成人常模筛查参考线为 160 分">
              <Info className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#172b26] sm:text-3xl">
              {report.totalScore}
            </span>
            <span className="text-xs text-[#6d847e]">/ 450</span>
          </div>
          <div className="mt-1.5 text-xs text-[#5c746e]">
            参考阈值：≤ 160 分
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5c746e]">
            <span>总均分（GSI）</span>
            <span title="总分除以 90，反映整体心理症状的平均严重程度">
              <Info className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#172b26] sm:text-3xl">
              {report.gsi.toFixed(2)}
            </span>
            <span className="text-xs text-[#6d847e]">/ 5.00</span>
          </div>
          <div className="mt-1.5 text-xs text-[#5c746e]">
            参考阈值：&lt; 2.00
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5c746e]">
            <span>阳性 / 阴性项目数</span>
            <span title="阳性项目为得分 ≥ 2 的题目数，阴性为得分 = 1 的题目数">
              <Info className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#172b26] sm:text-3xl">
              {report.positiveCount}
            </span>
            <span className="text-xs text-[#6d847e]">
              阳性 · {report.negativeCount} 阴性
            </span>
          </div>
          <div className="mt-1.5 text-xs text-[#5c746e]">
            阳性参考线：≤ 43 项
          </div>
        </div>

        <div className="rounded-2xl border border-[#dce7e3] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[#5c746e]">
            <span>阳性症状均分（PSDI）</span>
            <span title="仅统计出现症状（得分 ≥ 2）的项目的平均分，反映不适的集中强度">
              <Info className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-[#172b26] sm:text-3xl">
              {report.psdi.toFixed(2)}
            </span>
            <span className="text-xs text-[#6d847e]">/ 5.00</span>
          </div>
          <div className="mt-1.5 text-xs text-[#5c746e]">
            {report.positiveCount === 0
              ? "当前无阳性症状项目"
              : "反映有症状项的平均强度"}
          </div>
        </div>
      </section>

      {report.positiveTriggerReasons.length > 0 && (
        <div className="rounded-2xl border border-[#dce7e3] bg-white px-5 py-3.5 text-xs text-[#4a635d]">
          <span className="font-semibold text-[#172b26]">重点提示信号：</span>
          {report.positiveTriggerReasons.join("；")}。
        </div>
      )}

      {/* 雷达图与维度对比图 */}
      <ReportCharts factorScores={report.factorScores} />

      {/* 温和建议解读模块 */}
      <AiInsightPanel initialText={report.aiInsightText} />

      {/* 10 维度详细得分 */}
      <section className="rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#172b26]">
            10 个核心因子得分明细
          </h3>
          <p className="text-xs text-[#5c746e]">
            点击任意维度可展开查看通俗解释与日常自助调适小贴士
          </p>
        </div>

        <div className="divide-y divide-[#ebf2ef]">
          {report.factorScores.map((factor) => {
            const isOpen = expandedCode === factor.code;
            const barWidth = Math.min(
              100,
              Math.round((factor.meanScore / 5) * 100)
            );
            return (
              <div key={factor.code} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setExpandedCode(isOpen ? null : factor.code)}
                  className="flex w-full flex-col gap-2 text-left sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5 sm:w-52">
                    <span className="text-sm font-semibold text-[#172b26]">
                      {factor.name}
                    </span>
                    <span className="text-[11px] text-[#758d86]">
                      ({factor.itemCount}题)
                    </span>
                  </div>

                  <div className="flex flex-1 items-center gap-3 sm:px-4">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#edf4f1]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          factor.level === "SEVERE"
                            ? "bg-rose-500"
                            : factor.level === "MODERATE"
                              ? "bg-orange-500"
                              : factor.level === "MILD"
                                ? "bg-amber-500"
                                : "bg-[#2a7b6f]"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm font-bold text-[#172b26]">
                      {factor.meanScore.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:w-48 sm:justify-end">
                    <span className="text-xs text-[#6d847e]">
                      常模 {factor.normMean.toFixed(2)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_BADGE_STYLE[factor.level]}`}
                    >
                      {factor.levelLabel}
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
                  <div className="mt-3 rounded-2xl bg-[#f7faf8] p-4 text-xs leading-relaxed text-[#3a544e]">
                    <p>
                      <strong className="text-[#172b26]">维度释义：</strong>
                      {factor.description}
                    </p>
                    <p className="mt-2">
                      <strong className="text-[#2a7b6f]">温和自助建议：</strong>
                      {factor.selfCareTip}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 历史趋势折线图 */}
      {trendData.length >= 2 && (
        <section className="print-break-avoid rounded-3xl border border-[#dce7e3] bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#172b26]">
                历次测评总均分（GSI）趋势变化
              </h3>
              <p className="text-xs text-[#5c746e]">
                跟踪不同阶段的情绪与压力曲线，观察自我调适的长期效果
              </p>
            </div>
            <Link
              href="/history/"
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-[#2a7b6f] hover:underline"
            >
              <History className="h-3.5 w-3.5" />
              全部历史记录
            </Link>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f0ed" />
                <XAxis dataKey="date" tick={{ fill: "#4a635d", fontSize: 11 }} />
                <YAxis
                  domain={[1, 5]}
                  tick={{ fill: "#6b827c", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #dce7e3",
                    fontSize: "12px",
                  }}
                />
                <ReferenceLine y={2} stroke="#d99b26" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="gsi"
                  name="总均分 (GSI)"
                  stroke="#2a7b6f"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#2a7b6f" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <footer className="pt-2">
        <DisclaimerBanner compact variant="scl90" />
      </footer>
      </div>
    </main>
  );
}

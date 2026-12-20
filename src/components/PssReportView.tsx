"use client";

import Link from "next/link";
import { Printer, RotateCcw, Gauge, CheckCircle2, ArrowRight } from "lucide-react";
import type { StoredPssReport } from "@/lib/hub-reports";
import type { PssStressLevel } from "@/lib/pss-engine";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { formatDateTime, formatDuration } from "@/lib/utils";

const LEVEL_BADGE: Record<PssStressLevel, string> = {
  LOW: "bg-emerald-50 text-emerald-800 border-emerald-200",
  MODERATE: "bg-amber-50 text-amber-800 border-amber-200",
  HIGH: "bg-rose-50 text-rose-800 border-rose-200",
};

export function PssReportView({ report }: { report: StoredPssReport }) {
  const scorePct = Math.min(100, Math.round((report.totalScore / 40) * 100));
  const distressPct = Math.round((report.distressScore / 24) * 100);
  const copingPct = Math.round((report.copingScore / 16) * 100);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-semibold ${LEVEL_BADGE[report.level]}`}
            >
              <Gauge className="h-3.5 w-3.5" />
              {report.levelLabel}
            </span>
            <span className="text-xs text-[#5c746e]">
              测评时间：{formatDateTime(report.completedAt)} · 用时{" "}
              {formatDuration(report.durationSeconds)}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#172b26] sm:text-3xl">
            日常压力与情绪负荷快测报告（PSS-10）
          </h1>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfe0da] bg-white px-4 py-2 text-sm font-medium text-[#2c453f] hover:bg-[#f2f7f5]"
          >
            <Printer className="h-4 w-4" />
            打印 / 保存 PDF
          </button>
          <Link
            href="/pss/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a6799] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a5482]"
          >
            <RotateCcw className="h-4 w-4" />
            再次快测
          </Link>
        </div>
      </div>

      <DisclaimerBanner compact variant="pss" />

      {/* 压力总分仪表卡片 */}
      <section className="rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-medium text-[#5c746e]">
              知觉压力总分（0–40 分）
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-[#172b26]">
                {report.totalScore}
              </span>
              <span className="text-sm text-[#6d847e]">/ 40 分</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold text-[#354d47]">
              {report.headline}
            </p>
          </div>
          <div className="flex gap-2 text-xs text-[#5c746e]">
            <span>0–13 低压力</span>
            <span>·</span>
            <span>14–26 中等压力</span>
            <span>·</span>
            <span>27–40 高压力</span>
          </div>
        </div>

        <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#edf2f7]">
          <div
            className={`h-full rounded-full transition-all ${
              report.level === "HIGH"
                ? "bg-rose-500"
                : report.level === "MODERATE"
                  ? "bg-amber-500"
                  : "bg-emerald-600"
            }`}
            style={{ width: `${scorePct}%` }}
          />
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#3a544e]">
          {report.summaryText}
        </p>

        {/* 双子维度对比 */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#ebf2ef] pt-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#f8fafc] p-4">
            <div className="flex items-center justify-between text-xs text-[#5c746e]">
              <span>失控与无助感（越低越轻松）</span>
              <strong className="text-sm text-[#172b26]">
                {report.distressScore} / 24
              </strong>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e3eaf2]">
              <div
                className="h-full rounded-full bg-[#4a6799]"
                style={{ width: `${distressPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#f7faf8] p-4">
            <div className="flex items-center justify-between text-xs text-[#5c746e]">
              <span>自我掌控与应对效能（越高越稳健）</span>
              <strong className="text-sm text-[#172b26]">
                {report.copingScore} / 16
              </strong>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e2efe9]">
              <div
                className="h-full rounded-full bg-[#2a7b6f]"
                style={{ width: `${copingPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 可落地减压行动建议 */}
      <section className="rounded-3xl border border-[#dce7e3] bg-white p-6">
        <h3 className="text-base font-bold text-[#172b26]">
          即刻可落地的温和减压建议
        </h3>
        <div className="mt-4 space-y-3">
          {report.actionTips.map((tip, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl bg-[#f9fcfb] p-3.5 text-sm leading-relaxed text-[#2d453f]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4a6799]" />
              <span>{tip}</span>
            </div>
          ))}
        </div>

        <div className="no-print mt-6 flex flex-wrap items-center gap-3 border-t border-[#ebf2ef] pt-5">
          <Link
            href="/scl90/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#e6f4f1] px-4 py-2 text-xs font-semibold text-[#2a7b6f] hover:bg-[#d5ece7]"
          >
            进阶做 SCL-90 心理全景自评
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/tcm/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#eef6ea] px-4 py-2 text-xs font-semibold text-[#3b7245] hover:bg-[#dfeed8]"
          >
            顺便测一测中医九种体质
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}

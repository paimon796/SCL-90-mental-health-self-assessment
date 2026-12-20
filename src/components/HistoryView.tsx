"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Trash2,
  Brain,
  Leaf,
  Gauge,
} from "lucide-react";
import {
  deleteLocalReport,
  getLocalReports,
  type StoredReport,
} from "@/lib/local-reports";
import {
  deleteLocalTcmReport,
  deleteLocalPssReport,
  getLocalTcmReports,
  getLocalPssReports,
  type StoredTcmReport,
  type StoredPssReport,
} from "@/lib/hub-reports";
import { SEVERITY_LABEL_MAP } from "@/lib/scoring-engine";
import { formatDateTime, formatDuration } from "@/lib/utils";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

type FilterTab = "all" | "scl90" | "tcm" | "pss";

interface UnifiedHistoryRow {
  id: string;
  tool: "scl90" | "tcm" | "pss";
  badgeText: string;
  badgeClass: string;
  title: string;
  summary: string;
  durationSeconds: number;
  createdAt: string;
  href: string;
}

function buildUnifiedRows(
  scl: StoredReport[],
  tcm: StoredTcmReport[],
  pss: StoredPssReport[]
): UnifiedHistoryRow[] {
  const rows: UnifiedHistoryRow[] = [
    ...scl.map((r) => ({
      id: r.id,
      tool: "scl90" as const,
      badgeText: `心理自评 · ${SEVERITY_LABEL_MAP[r.overallLevel] ?? "正常"}`,
      badgeClass: "bg-[#e6f4f1] text-[#216359] border-[#bfe2da]",
      title: `总分 ${r.totalScore} · 总均分 ${r.gsi.toFixed(2)}`,
      summary: `阳性项目 ${r.positiveCount} 项 · 阳性症状均分 ${r.psdi.toFixed(2)}`,
      durationSeconds: r.durationSeconds,
      createdAt: r.createdAt,
      href: `/report/?id=${encodeURIComponent(r.id)}`,
    })),
    ...tcm.map((r) => ({
      id: r.id,
      tool: "tcm" as const,
      badgeText: `中医体质 · ${r.primaryConstitution.name}`,
      badgeClass: "bg-[#eef6ea] text-[#2f5d38] border-[#c8e1c2]",
      title: r.summaryHeadline,
      summary: `主导转化分 ${r.primaryConstitution.convertedScore} 分 · 明显偏颇 ${r.confirmedBiased.length} 项`,
      durationSeconds: r.durationSeconds,
      createdAt: r.createdAt,
      href: `/tcm/report/?id=${encodeURIComponent(r.id)}`,
    })),
    ...pss.map((r) => ({
      id: r.id,
      tool: "pss" as const,
      badgeText: `压力快测 · ${r.levelLabel}`,
      badgeClass: "bg-[#edf2fa] text-[#3a5482] border-[#c7d6ec]",
      title: `知觉压力总分 ${r.totalScore} / 40 分`,
      summary: `失控感 ${r.distressScore}/24 · 自我掌控效能 ${r.copingScore}/16`,
      durationSeconds: r.durationSeconds,
      createdAt: r.createdAt,
      href: `/pss/report/?id=${encodeURIComponent(r.id)}`,
    })),
  ];

  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function HistoryView() {
  const [rows, setRows] = useState<UnifiedHistoryRow[]>([]);
  const [tab, setTab] = useState<FilterTab>("all");
  const [mounted, setMounted] = useState(false);

  const reload = () => {
    setRows(
      buildUnifiedRows(
        getLocalReports(),
        getLocalTcmReports(),
        getLocalPssReports()
      )
    );
  };

  useEffect(() => {
    reload();
    setMounted(true);
  }, []);

  const handleDelete = (row: UnifiedHistoryRow) => {
    if (!window.confirm("确定要删除这条本地历史测评记录吗？删除后无法恢复。")) {
      return;
    }
    if (row.tool === "scl90") deleteLocalReport(row.id);
    if (row.tool === "tcm") deleteLocalTcmReport(row.id);
    if (row.tool === "pss") deleteLocalPssReport(row.id);
    reload();
  };

  const filtered =
    tab === "all" ? rows : rows.filter((r) => r.tool === tab);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172b26]">统一历史报告中心</h1>
          <p className="text-xs text-[#5c746e]">
            集中管理您的心理自评、中医体质辨识与压力快测记录，所有数据均仅保存于本机浏览器
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#216359]"
        >
          返回工具大厅
        </Link>
      </div>

      {/* 分类筛选 Tab */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `全部记录 (${rows.length})` },
            {
              key: "scl90",
              label: `心理自评 SCL-90 (${rows.filter((r) => r.tool === "scl90").length})`,
            },
            {
              key: "tcm",
              label: `中医体质 (${rows.filter((r) => r.tool === "tcm").length})`,
            },
            {
              key: "pss",
              label: `压力快测 (${rows.filter((r) => r.tool === "pss").length})`,
            },
          ] as Array<{ key: FilterTab; label: string }>
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === item.key
                ? "bg-[#172b26] text-white"
                : "border border-[#dce7e3] bg-white text-[#4a635d] hover:bg-[#eef5f2]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {!mounted ? null : filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#172b26]">
            当前分类暂无测评记录
          </p>
          <p className="mt-1.5 text-sm text-[#5c746e]">
            从下方任选一项工具完成自评后，报告将自动保存在这里。
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/scl90/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#216359]"
            >
              <Brain className="h-3.5 w-3.5" />
              心理自评
            </Link>
            <Link
              href="/tcm/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b7245] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2f5d38]"
            >
              <Leaf className="h-3.5 w-3.5" />
              中医体质
            </Link>
            <Link
              href="/pss/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a6799] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3a5482]"
            >
              <Gauge className="h-3.5 w-3.5" />
              压力快测
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((row) => (
            <div
              key={`${row.tool}-${row.id}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dce7e3] bg-white p-5 transition-all hover:border-[#2a7b6f]/50 hover:shadow-xs sm:flex-row sm:items-center"
            >
              <Link href={row.href} className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${row.badgeClass}`}
                  >
                    {row.badgeText}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#5c746e]">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(row.createdAt)}
                  </span>
                  <span className="text-xs text-[#758d86]">
                    用时 {formatDuration(row.durationSeconds)}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#172b26]">
                  {row.title}
                </div>
                <div className="text-xs text-[#5c746e]">{row.summary}</div>
              </Link>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <Link
                  href={row.href}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#2a7b6f] hover:underline"
                >
                  查看报告
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(row)}
                  className="rounded-lg p-1.5 text-[#8ba09a] transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="删除记录"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DisclaimerBanner compact variant="hub" />
    </main>
  );
}

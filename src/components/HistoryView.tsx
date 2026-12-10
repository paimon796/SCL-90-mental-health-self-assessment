"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Calendar,
  Trash2,
} from "lucide-react";
import {
  deleteLocalReport,
  getLocalReports,
  type StoredReport,
} from "@/lib/local-reports";
import { SEVERITY_LABEL_MAP, type SeverityLevel } from "@/lib/scoring-engine";
import { formatDateTime, formatDuration } from "@/lib/utils";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

const BADGE_STYLE: Record<SeverityLevel, string> = {
  NORMAL: "bg-emerald-50 text-emerald-800 border-emerald-200",
  MILD: "bg-amber-50 text-amber-800 border-amber-200",
  MODERATE: "bg-orange-50 text-orange-800 border-orange-200",
  SEVERE: "bg-rose-50 text-rose-800 border-rose-200",
};

export function HistoryView() {
  const [items, setItems] = useState<StoredReport[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setItems(getLocalReports());
    setMounted(true);
  }, []);

  const handleDelete = (id: string) => {
    if (!window.confirm("确定要删除这条本地历史测评记录吗？删除后无法恢复。")) {
      return;
    }
    setItems(deleteLocalReport(id));
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172b26]">历史测评报告</h1>
          <p className="text-xs text-[#5c746e]">
            所有报告均仅保存在您的浏览器本地存储中，不上传任何服务器，充分保护隐私
          </p>
        </div>
        <Link
          href="/assessment/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#216359]"
        >
          <ClipboardList className="h-4 w-4" />
          开始新测评
        </Link>
      </div>

      {!mounted ? null : items.length === 0 ? (
        <div className="rounded-3xl border border-[#dce7e3] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#172b26]">
            暂无历史测评记录
          </p>
          <p className="mt-1.5 text-sm text-[#5c746e]">
            完成一次 90 题自评后，您的可视化报告将自动保存在这里。
          </p>
          <Link
            href="/assessment/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#216359]"
          >
            立即开始自评
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dce7e3] bg-white p-5 transition-all hover:border-[#2a7b6f]/50 hover:shadow-xs sm:flex-row sm:items-center"
            >
              <Link
                href={`/report/?id=${encodeURIComponent(item.id)}`}
                className="flex-1 space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_STYLE[item.overallLevel] ?? BADGE_STYLE.NORMAL}`}
                  >
                    {SEVERITY_LABEL_MAP[item.overallLevel] ?? "正常范围"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#5c746e]">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(item.createdAt)}
                  </span>
                  <span className="text-xs text-[#758d86]">
                    用时 {formatDuration(item.durationSeconds)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-[#2d453f]">
                  <span>
                    总分 <strong>{item.totalScore}</strong>
                  </span>
                  <span>
                    总均分 <strong>{item.gsi.toFixed(2)}</strong>
                  </span>
                  <span>
                    阳性项目 <strong>{item.positiveCount}</strong> 项
                  </span>
                  <span>
                    PSDI <strong>{item.psdi.toFixed(2)}</strong>
                  </span>
                </div>
              </Link>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <Link
                  href={`/report/?id=${encodeURIComponent(item.id)}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#2a7b6f] hover:underline"
                >
                  查看完整报告
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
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

      <DisclaimerBanner compact />
    </main>
  );
}

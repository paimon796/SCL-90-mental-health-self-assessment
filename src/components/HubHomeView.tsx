"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Leaf,
  Gauge,
  Clock,
  ShieldCheck,
  History,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useAssessmentStore } from "@/store/assessment-store";
import { useTcmStore } from "@/store/tcm-store";
import { usePssStore } from "@/store/pss-store";
import { getLocalReports, type StoredReport } from "@/lib/local-reports";
import {
  getLocalTcmReports,
  getLocalPssReports,
  type StoredTcmReport,
  type StoredPssReport,
} from "@/lib/hub-reports";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { formatDateTime } from "@/lib/utils";

interface RecentUnifiedItem {
  id: string;
  tool: "scl90" | "tcm" | "pss";
  toolLabel: string;
  headline: string;
  meta: string;
  href: string;
  createdAt: string;
}

export function HubHomeView() {
  const sclStore = useAssessmentStore();
  const tcmStore = useTcmStore();
  const pssStore = usePssStore();

  const [sclLatest, setSclLatest] = useState<StoredReport | null>(null);
  const [tcmLatest, setTcmLatest] = useState<StoredTcmReport | null>(null);
  const [pssLatest, setPssLatest] = useState<StoredPssReport | null>(null);
  const [recentList, setRecentList] = useState<RecentUnifiedItem[]>([]);

  useEffect(() => {
    const sclList = getLocalReports();
    const tcmList = getLocalTcmReports();
    const pssList = getLocalPssReports();

    setSclLatest(sclList[0] ?? null);
    setTcmLatest(tcmList[0] ?? null);
    setPssLatest(pssList[0] ?? null);

    const merged: RecentUnifiedItem[] = [
      ...sclList.map((r) => ({
        id: r.id,
        tool: "scl90" as const,
        toolLabel: "心理健康自评 · SCL-90",
        headline: `${r.overallLevelLabel} · 总分 ${r.totalScore}`,
        meta: `总均分 ${r.gsi.toFixed(2)} · 阳性 ${r.positiveCount} 项`,
        href: `/report/?id=${encodeURIComponent(r.id)}`,
        createdAt: r.createdAt,
      })),
      ...tcmList.map((r) => ({
        id: r.id,
        tool: "tcm" as const,
        toolLabel: "中医九种体质辨识",
        headline: r.summaryHeadline,
        meta: `主导：${r.primaryConstitution.name}（${r.primaryConstitution.convertedScore} 分）`,
        href: `/tcm/report/?id=${encodeURIComponent(r.id)}`,
        createdAt: r.createdAt,
      })),
      ...pssList.map((r) => ({
        id: r.id,
        tool: "pss" as const,
        toolLabel: "日常压力快测 · PSS-10",
        headline: `${r.levelLabel} · ${r.totalScore} / 40 分`,
        meta: `掌控效能 ${r.copingScore}/16`,
        href: `/pss/report/?id=${encodeURIComponent(r.id)}`,
        createdAt: r.createdAt,
      })),
    ]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);

    setRecentList(merged);
  }, []);

  const sclDraftCount = sclStore.hasHydrated
    ? Object.keys(sclStore.answers).length
    : 0;
  const tcmDraftCount = tcmStore.hasHydrated
    ? Object.keys(tcmStore.answers).length
    : 0;
  const pssDraftCount = pssStore.hasHydrated
    ? Object.keys(pssStore.answers).length
    : 0;

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      {/* 顶部欢迎横幅 */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#e6f4f1]/80 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[#eef6ea]/80 blur-3xl" />

        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1 text-xs font-medium text-[#2a7b6f]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>一站式身心健康自评工具箱 · 纯静态 H5 · 数据 100% 留存本地</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#172b26] sm:text-4xl">
            关爱自己，从读懂身心状态开始
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#4a635d] sm:text-base">
            这里汇聚了 3 套参考临床与国标量表打造的自助评估工具——从
            <strong>心理健康十维度全景</strong>、<strong>中医九种体质辨识</strong>
            到<strong>日常压力 2 分钟快测</strong>。所有测评均支持防刷新自动保存、可视化图表报告与温和调养建议，无需登录，打开即测。
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#4a635d]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#2a7b6f]" />
              零服务器上传，隐私仅存本机
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#2a7b6f]" />
              点击选项自动跳题，手机电脑自适应
            </span>
            <span className="inline-flex items-center gap-1.5">
              <History className="h-4 w-4 text-[#2a7b6f]" />
              支持历史记录对比与 PDF 打印保存
            </span>
          </div>
        </div>
      </section>

      {/* 三大核心自评工具卡片矩阵 */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172b26] sm:text-xl">
              选择一项自评工具开始体验
            </h2>
            <p className="text-xs text-[#5c746e]">
              可根据当下需要自由选择深度全景评估或 2 分钟快速筛查
            </p>
          </div>
          <Link
            href="/history/"
            className="text-xs font-medium text-[#2a7b6f] hover:underline"
          >
            统一历史报告中心 →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* 卡片 1：多维度心理健康自评（SCL-90） */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#d6e6e1] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#2a7b6f]/50 hover:shadow-md">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f4f1] text-[#2a7b6f]">
                  <Brain className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[#e6f4f1] px-2.5 py-1 text-[11px] font-semibold text-[#2a7b6f]">
                  90 题 · 10 维度
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#172b26]">
                  多维度心理健康自评
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5c746e]">
                  原型参考 SCL-90 症状自评量表
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4a635d]">
                  全面覆盖躯体化、强迫、人际敏感、抑郁、焦虑、敌对、恐怖、偏执、精神病性与睡眠饮食 10 大维度，生成十维度雷达图、成人常模对比与温和解读。
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#647b75]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  约 8–12 分钟
                </span>
                <span>·</span>
                <span>评估近一周状态</span>
              </div>

              {sclDraftCount > 0 && sclDraftCount < 90 ? (
                <div className="rounded-xl bg-[#eef8f5] px-3 py-2 text-xs font-medium text-[#216359]">
                  进度保存中：已答 {sclDraftCount} / 90 题，可继续作答
                </div>
              ) : sclLatest ? (
                <Link
                  href={`/report/?id=${encodeURIComponent(sclLatest.id)}`}
                  className="block rounded-xl bg-[#f7faf8] px-3 py-2 text-xs text-[#4a635d] hover:bg-[#eef6f3]"
                >
                  上次报告：<strong>{sclLatest.overallLevelLabel}</strong>（总分{" "}
                  {sclLatest.totalScore}）→
                </Link>
              ) : null}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <Link
                href={sclDraftCount > 0 && sclDraftCount < 90 ? "/assessment/" : "/scl90/"}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#216359]"
              >
                {sclDraftCount > 0 && sclDraftCount < 90
                  ? "继续心理自评"
                  : "进入心理自评"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>

          {/* 卡片 2：中医九种体质辨识（TCM-60） */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#d9e7d6] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#3b7245]/50 hover:shadow-md">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef6ea] text-[#3b7245]">
                  <Leaf className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[#eef6ea] px-2.5 py-1 text-[11px] font-semibold text-[#3b7245]">
                  60 题 · 9 大体质
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#172b26]">
                  中医九种体质辨识
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5c746e]">
                  参考中华中医药学会 ZYYXH/T157-2009 标准
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4a635d]">
                  精准判定平和、气虚、阳虚、阴虚、痰湿、湿热、血瘀、气郁、特禀 9 种体质及兼夹倾向，输出九体质雷达图与食疗、起居、运动、穴位四季调养方案。
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#647b75]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  约 6–8 分钟
                </span>
                <span>·</span>
                <span>评估近一年体质</span>
              </div>

              {tcmDraftCount > 0 && tcmDraftCount < 60 ? (
                <div className="rounded-xl bg-[#eef6ea] px-3 py-2 text-xs font-medium text-[#2f5d38]">
                  进度保存中：已答 {tcmDraftCount} / 60 题，可继续辨识
                </div>
              ) : tcmLatest ? (
                <Link
                  href={`/tcm/report/?id=${encodeURIComponent(tcmLatest.id)}`}
                  className="block rounded-xl bg-[#f7faf8] px-3 py-2 text-xs text-[#4a635d] hover:bg-[#eef6ea]"
                >
                  上次辨识：<strong>{tcmLatest.primaryConstitution.name}</strong>
                  （{tcmLatest.primaryConstitution.convertedScore} 分）→
                </Link>
              ) : null}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <Link
                href={
                  tcmDraftCount > 0 && tcmDraftCount < 60
                    ? "/tcm/assessment/"
                    : "/tcm/"
                }
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3b7245] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2f5d38]"
              >
                {tcmDraftCount > 0 && tcmDraftCount < 60
                  ? "继续体质辨识"
                  : "进入体质辨识"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>

          {/* 卡片 3：日常压力负荷快测（PSS-10） */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#dbe4ef] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#4a6799]/50 hover:shadow-md">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2fa] text-[#4a6799]">
                  <Gauge className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[#edf2fa] px-2.5 py-1 text-[11px] font-semibold text-[#4a6799]">
                  10 题 · 2 分钟快测
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#172b26]">
                  日常压力负荷快测
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5c746e]">
                  国际通用 PSS-10 知觉压力量表
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#4a635d]">
                  只需 2 分钟即可快速衡量近一个月的压力超载水平、失控感与自我掌控效能，适合日常高频自查，并给出即刻可落地的减压行动建议。
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#647b75]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  约 1–2 分钟
                </span>
                <span>·</span>
                <span>评估近一个月压力</span>
              </div>

              {pssDraftCount > 0 && pssDraftCount < 10 ? (
                <div className="rounded-xl bg-[#edf2fa] px-3 py-2 text-xs font-medium text-[#3a5482]">
                  进度保存中：已答 {pssDraftCount} / 10 题
                </div>
              ) : pssLatest ? (
                <Link
                  href={`/pss/report/?id=${encodeURIComponent(pssLatest.id)}`}
                  className="block rounded-xl bg-[#f8fafc] px-3 py-2 text-xs text-[#4a635d] hover:bg-[#edf2fa]"
                >
                  上次快测：<strong>{pssLatest.levelLabel}</strong>（
                  {pssLatest.totalScore}/40 分）→
                </Link>
              ) : null}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <Link
                href="/pss/"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4a6799] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3a5482]"
              >
                {pssDraftCount > 0 && pssDraftCount < 10
                  ? "继续压力快测"
                  : "开始 2 分钟快测"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 最近测评记录速览（如有） */}
      {recentList.length > 0 && (
        <section className="rounded-3xl border border-[#dce7e3] bg-white p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#172b26]">
              本机最近测评记录
            </h2>
            <Link
              href="/history/"
              className="text-xs font-medium text-[#2a7b6f] hover:underline"
            >
              查看全部历史 →
            </Link>
          </div>
          <div className="divide-y divide-[#ebf2ef]">
            {recentList.map((item) => (
              <Link
                key={`${item.tool}-${item.id}`}
                href={item.href}
                className="flex flex-col justify-between gap-1 py-3 transition-colors hover:bg-[#f9fcfb] sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.tool === "scl90"
                          ? "bg-[#e6f4f1] text-[#2a7b6f]"
                          : item.tool === "tcm"
                            ? "bg-[#eef6ea] text-[#3b7245]"
                            : "bg-[#edf2fa] text-[#4a6799]"
                      }`}
                    >
                      {item.toolLabel}
                    </span>
                    <span className="text-sm font-semibold text-[#172b26]">
                      {item.headline}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#5c746e]">
                    {item.meta} · {formatDateTime(item.createdAt)}
                  </div>
                </div>
                <span className="text-xs font-medium text-[#2a7b6f]">
                  查看报告 →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 底部统一非医疗诊断免责声明 */}
      <DisclaimerBanner variant="hub" />
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Sparkles,
  RotateCcw,
  Activity,
} from "lucide-react";
import { useAssessmentStore } from "@/store/assessment-store";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import type { FactorDefinition } from "@/lib/scale-schema";

interface LandingViewProps {
  factors: FactorDefinition[];
}

export function LandingView({ factors }: LandingViewProps) {
  const router = useRouter();
  const {
    answers,
    currentIndex,
    disclaimerAccepted,
    hasHydrated,
    acceptDisclaimer,
    resetAssessment,
  } = useAssessmentStore();

  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (hasHydrated && disclaimerAccepted) {
      setChecked(true);
    }
  }, [hasHydrated, disclaimerAccepted]);

  const answeredCount = Object.keys(answers).length;
  const hasDraft = hasHydrated && answeredCount > 0 && answeredCount < 90;

  const handleStart = () => {
    if (!checked) return;
    acceptDisclaimer();
    router.push("/assessment/");
  };

  const handleRestart = () => {
    if (!checked) return;
    resetAssessment(false);
    acceptDisclaimer();
    router.push("/assessment/");
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#e6f4f1]/70 blur-3xl" />
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f1] px-3.5 py-1 text-xs font-medium text-[#2a7b6f]">
            <Activity className="h-3.5 w-3.5" />
            <span>参考临床通用 SCL-90 症状自评量表 · 90 题 · 10 核心维度</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#172b26] sm:text-4xl">
              温柔觉察内心状态，看清你的十维度心理画像
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4a635d] sm:text-base">
              请找一个安静、不被打扰的角落，结合<strong>最近一周（包括今天）</strong>
              的真实感受完成 90 道轻量化自评。系统支持防刷新自动保存、点击自动跳转与专业多维度可视化报告解读。
            </p>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Clock className="h-5 w-5 shrink-0 text-[#2a7b6f]" />
              <div>
                <div className="text-sm font-semibold">约 8–12 分钟</div>
                <div className="text-xs text-[#5c746e]">点击即自动跳转，随时断点续答</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Lock className="h-5 w-5 shrink-0 text-[#2a7b6f]" />
              <div>
                <div className="text-sm font-semibold">全本地零上传</div>
                <div className="text-xs text-[#5c746e]">无需注册，数据仅保存于您当前浏览器</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Sparkles className="h-5 w-5 shrink-0 text-[#2a7b6f]" />
              <div>
                <div className="text-sm font-semibold">雷达图 + 温和建议</div>
                <div className="text-xs text-[#5c746e]">对照成人常模，生成可执行调适指南</div>
              </div>
            </div>
          </div>

          {/* Draft resume callout */}
          {hasDraft && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2a7b6f]/30 bg-[#eef8f5] p-4 sm:flex-row sm:items-center">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#172b26]">
                  检测到您有未完成的测评进度（已完成 {answeredCount} / 90 题，停留在第{" "}
                  {currentIndex + 1} 题）
                </div>
                <div className="text-xs text-[#4a635d]">
                  您的作答已自动安全保存，可无缝继续或重新开始。
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    acceptDisclaimer();
                    router.push("/assessment/");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2a7b6f] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#216359]"
                >
                  继续作答
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Disclaimer & Consent */}
          <DisclaimerBanner variant="scl90" />

          <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#354d47]">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-[#b8ccc5] text-[#2a7b6f] focus:ring-[#2a7b6f]"
              />
              <span>
                我已阅读并知晓上述免责声明，了解本自评结果仅供个人参考，不替代临床医生诊断。
              </span>
            </label>

            <div className="flex shrink-0 items-center gap-2.5">
              {hasDraft && (
                <button
                  type="button"
                  disabled={!checked}
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#cde0d9] bg-white px-4 py-2.5 text-sm font-medium text-[#354d47] transition-colors hover:bg-[#f2f7f5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  重新开始
                </button>
              )}
              <button
                type="button"
                disabled={!checked}
                onClick={handleStart}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2a7b6f] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#216359] disabled:cursor-not-allowed disabled:bg-[#9bbdb6]"
              >
                <span>{hasDraft ? "继续当前测评" : "开始 90 题自评"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 10 Dimensions Overview */}
      <section className="mt-10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172b26]">
              涵盖 10 大核心评估维度
            </h2>
            <p className="text-xs text-[#5c746e]">
              测评完成后将自动计算总分、总均分（GSI）、阳性项目数、阳性症状均分（PSDI）及以下 10 项因子分
            </p>
          </div>
          <Link
            href="/history/"
            className="text-xs font-medium text-[#2a7b6f] hover:underline"
          >
            查看我的历史报告 →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {factors.map((factor) => (
            <div
              key={factor.code}
              className="rounded-2xl border border-[#dce7e3] bg-white p-4 transition-colors hover:border-[#2a7b6f]/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#172b26]">
                  {factor.name}
                </span>
                <CheckCircle2 className="h-4 w-4 text-[#2a7b6f]/70" />
              </div>
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#5c746e]">
                {factor.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

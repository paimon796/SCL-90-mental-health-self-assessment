"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Leaf,
  Lock,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  UserRound,
} from "lucide-react";
import { useTcmStore } from "@/store/tcm-store";
import type { TcmConstitutionDefinition } from "@/lib/tcm-schema";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

interface TcmLandingViewProps {
  constitutions: TcmConstitutionDefinition[];
}

export function TcmLandingView({ constitutions }: TcmLandingViewProps) {
  const router = useRouter();
  const {
    gender,
    answers,
    currentIndex,
    disclaimerAccepted,
    hasHydrated,
    setGender,
    acceptDisclaimer,
    resetAssessment,
  } = useTcmStore();

  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (hasHydrated && disclaimerAccepted) {
      setChecked(true);
    }
  }, [hasHydrated, disclaimerAccepted]);

  const answeredCount = Object.keys(answers).length;
  const hasDraft = hasHydrated && answeredCount > 0 && answeredCount < 60;

  const handleStart = () => {
    if (!checked) return;
    acceptDisclaimer();
    router.push("/tcm/assessment/");
  };

  const handleRestart = () => {
    if (!checked) return;
    resetAssessment(false);
    acceptDisclaimer();
    router.push("/tcm/assessment/");
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="relative overflow-hidden rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#edf5e6]/80 blur-3xl" />
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eef6ea] px-3.5 py-1 text-xs font-medium text-[#3b7245]">
            <Leaf className="h-3.5 w-3.5" />
            <span>参考中华中医药学会《中医体质分类与判定》标准 · 60 题 · 九大体质</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#172b26] sm:text-4xl">
              中医九种体质辨识，定制你的四季温和调养方案
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#4a635d] sm:text-base">
              请结合<strong>近一年来</strong>
              的日常身体体验与饮食睡眠感受完成 60 道辨识题。系统将按国家标准转化分公式计算 9 种体质得分，识别主体质与兼夹体质，并提供专属的饮食、起居、运动与穴位保健建议。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Clock className="h-5 w-5 shrink-0 text-[#3b7245]" />
              <div>
                <div className="text-sm font-semibold">约 6–8 分钟</div>
                <div className="text-xs text-[#5c746e]">点击即自动跳转，支持断点续答</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Lock className="h-5 w-5 shrink-0 text-[#3b7245]" />
              <div>
                <div className="text-sm font-semibold">全本地零上传</div>
                <div className="text-xs text-[#5c746e]">数据仅保存于您当前浏览器</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#e5efeb] bg-[#f9fcfb] p-3.5">
              <Sparkles className="h-5 w-5 shrink-0 text-[#3b7245]" />
              <div>
                <div className="text-sm font-semibold">九体质雷达图 + 调养方案</div>
                <div className="text-xs text-[#5c746e]">精准识别主体质与兼夹体质</div>
              </div>
            </div>
          </div>

          {/* 性别选择（适配第 39 题湿热质性别条目） */}
          <div className="rounded-2xl border border-[#dce7e3] bg-[#f9fcfb] p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <UserRound className="h-5 w-5 text-[#3b7245]" />
                <div>
                  <div className="text-sm font-semibold text-[#172b26]">
                    请选择您的生理性别（用于适配 1 道性别专属题目）
                  </div>
                  <div className="text-xs text-[#5c746e]">
                    国家标准中湿热质第 39 题男女表述不同，仅在本地用于切换题干
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    gender === "female"
                      ? "bg-[#3b7245] text-white shadow-xs"
                      : "border border-[#d0e0da] bg-white text-[#354d47] hover:bg-[#eef6ea]"
                  }`}
                >
                  女性
                </button>
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    gender === "male"
                      ? "bg-[#3b7245] text-white shadow-xs"
                      : "border border-[#d0e0da] bg-white text-[#354d47] hover:bg-[#eef6ea]"
                  }`}
                >
                  男性
                </button>
              </div>
            </div>
          </div>

          {hasDraft && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#3b7245]/30 bg-[#eef6ea] p-4 sm:flex-row sm:items-center">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#172b26]">
                  检测到未完成的中医体质辨识进度（已完成 {answeredCount} / 60 题，停留在第{" "}
                  {currentIndex + 1} 题）
                </div>
                <div className="text-xs text-[#4a635d]">
                  您的作答已自动保存在本地，可以无缝继续。
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  acceptDisclaimer();
                  router.push("/tcm/assessment/");
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#3b7245] px-4 py-2 text-sm font-medium text-white hover:bg-[#2f5d38]"
              >
                继续作答
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <DisclaimerBanner variant="tcm" />

          <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#354d47]">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-[#b8ccc5] text-[#3b7245] focus:ring-[#3b7245]"
              />
              <span>
                我已了解本辨识结果仅作中医养生与自我健康参考，不替代医院中医科临床辨证论治。
              </span>
            </label>

            <div className="flex shrink-0 items-center gap-2.5">
              {hasDraft && (
                <button
                  type="button"
                  disabled={!checked}
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#cde0d9] bg-white px-4 py-2.5 text-sm font-medium text-[#354d47] hover:bg-[#f2f7f5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  重新开始
                </button>
              )}
              <button
                type="button"
                disabled={!checked}
                onClick={handleStart}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3b7245] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#2f5d38] disabled:cursor-not-allowed disabled:bg-[#a6bfa9]"
              >
                <span>{hasDraft ? "继续体质辨识" : "开始 60 题体质辨识"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 九种体质概览 */}
      <section className="mt-10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172b26]">
              中医九种标准体质类型
            </h2>
            <p className="text-xs text-[#5c746e]">
              平和质为理想均衡状态，其余八种为常见偏颇体质，多数人可能呈现「主体质 + 兼夹体质」组合
            </p>
          </div>
          <Link
            href="/history/"
            className="text-xs font-medium text-[#3b7245] hover:underline"
          >
            查看历史报告 →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {constitutions.map((c) => (
            <div
              key={c.code}
              className="rounded-2xl border border-[#dce7e3] bg-white p-4 transition-colors hover:border-[#3b7245]/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#172b26]">
                    {c.name}
                  </span>
                  {c.isBalanced && (
                    <span className="rounded-full bg-[#eef6ea] px-2 py-0.5 text-[10px] font-semibold text-[#3b7245]">
                      理想均衡态
                    </span>
                  )}
                </div>
                <CheckCircle2 className="h-4 w-4 text-[#3b7245]/70" />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5c746e]">
                {c.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

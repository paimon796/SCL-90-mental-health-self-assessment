"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  X,
  Check,
  Loader2,
  RotateCcw,
  Clock,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import type { TcmScale } from "@/lib/tcm-schema";
import { useTcmStore } from "@/store/tcm-store";
import { saveLocalTcmReport } from "@/lib/hub-reports";
import { formatDuration } from "@/lib/utils";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

interface TcmQuizProps {
  scale: TcmScale;
}

function getTcmMilestone(answered: number): string {
  if (answered === 0) return "请回想「近一年来」的总体身体体验从容作答";
  if (answered < 20) return "按日常最常见的情况作答即可，无需过度纠结偶发状态";
  if (answered < 40) return "已完成 1/3 以上，继续感受身体的寒热虚实信号";
  if (answered < 55) return "已完成 2/3 以上，九大体质画像即将揭晓";
  if (answered < 60) return "还差最后几题，马上为您生成中医体质辨识与调养方案";
  return "全部 60 题已完成，点击下方按钮生成专属体质报告";
}

export function TcmQuiz({ scale }: TcmQuizProps) {
  const router = useRouter();
  const {
    gender,
    currentIndex,
    answers,
    elapsedSeconds,
    hasHydrated,
    setGender,
    setAnswer,
    setCurrentIndex,
    tickSecond,
    resetAssessment,
  } = useTcmStore();

  const [direction, setDirection] = useState<1 | -1>(1);
  const [navOpen, setNavOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [recentPicked, setRecentPicked] = useState<number | null>(null);

  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = scale.questions.length;
  const currentQuestion = scale.questions[currentIndex] ?? scale.questions[0];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const allAnswered = answeredCount === totalQuestions;

  const questionDisplayText =
    gender === "female" && currentQuestion.femaleText
      ? currentQuestion.femaleText
      : gender === "male" && currentQuestion.maleText
        ? currentQuestion.maleText
        : currentQuestion.text;

  const firstUnansweredIndex = useMemo(() => {
    return scale.questions.findIndex((q) => answers[q.id] === undefined);
  }, [scale.questions, answers]);

  useEffect(() => {
    if (!hasHydrated || submitting) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        tickSecond();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [hasHydrated, submitting, tickSecond]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  const handleSelectOption = useCallback(
    (score: number) => {
      if (submitting) return;
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);

      const qId = currentQuestion.id;
      const isLast = currentIndex >= totalQuestions - 1;
      const targetIndex = isLast ? currentIndex : currentIndex + 1;

      setAnswer(qId, score);
      setRecentPicked(score);
      setSubmitError(null);

      if (!isLast) {
        autoAdvanceTimer.current = setTimeout(() => {
          setDirection(1);
          setCurrentIndex(targetIndex);
          setRecentPicked(null);
        }, 220);
      } else {
        autoAdvanceTimer.current = setTimeout(() => {
          setRecentPicked(null);
        }, 220);
      }
    },
    [
      submitting,
      currentQuestion.id,
      currentIndex,
      totalQuestions,
      setAnswer,
      setCurrentIndex,
    ]
  );

  const goPrev = useCallback(() => {
    if (currentIndex <= 0) return;
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    setRecentPicked(null);
    setDirection(-1);
    setCurrentIndex(currentIndex - 1);
  }, [currentIndex, setCurrentIndex]);

  const goNext = useCallback(() => {
    if (currentIndex >= totalQuestions - 1) return;
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    setRecentPicked(null);
    setDirection(1);
    setCurrentIndex(currentIndex + 1);
  }, [currentIndex, totalQuestions, setCurrentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (navOpen || submitting) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (["1", "2", "3", "4", "5"].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key));
      } else if (e.key === "ArrowLeft" || e.key === "Backspace") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navOpen, submitting, handleSelectOption, goPrev, goNext]);

  const handleSubmit = () => {
    if (!allAnswered) {
      if (firstUnansweredIndex >= 0) {
        setDirection(firstUnansweredIndex > currentIndex ? 1 : -1);
        setCurrentIndex(firstUnansweredIndex);
      }
      setSubmitError(
        `还有 ${totalQuestions - answeredCount} 道题未作答，已为您定位到第 ${firstUnansweredIndex + 1} 题。`
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const report = saveLocalTcmReport(
        answers,
        gender,
        Math.max(1, elapsedSeconds)
      );
      resetAssessment(true);
      router.push(`/tcm/report/?id=${encodeURIComponent(report.id)}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "生成体质报告失败，请重试"
      );
      setSubmitting(false);
    }
  };

  if (!hasHydrated) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-sm text-[#4a635d]">
          <Loader2 className="h-5 w-5 animate-spin text-[#3b7245]" />
          <span>正在恢复您的体质辨识进度...</span>
        </div>
      </div>
    );
  }

  const selectedValue = recentPicked ?? answers[currentQuestion.id];

  return (
    <div className="min-h-[calc(100vh-4rem)] pb-16">
      <div className="sticky top-16 z-20 border-b border-[#dce7e3] bg-white/92 backdrop-blur-md">
        <div className="h-1.5 w-full bg-[#e9f0e7]">
          <motion.div
            className="h-full bg-[#3b7245]"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          />
        </div>

        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-lg bg-[#eef6ea] px-2.5 py-1 text-xs font-semibold text-[#3b7245]">
              已完成 {answeredCount} / {totalQuestions}（{progressPercent}%）
            </span>
            <span className="hidden items-center gap-1 text-xs text-[#5c746e] sm:inline-flex">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span className="hidden items-center gap-1 text-xs text-[#5c746e] md:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#3b7245]" />
              本地防刷新自动保存
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d0e0da] bg-white px-3 py-1.5 text-xs font-medium text-[#2c453f] hover:bg-[#f2f7f5]"
            >
              <Grid2X2 className="h-3.5 w-3.5" />
              答题卡
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  answeredCount === 0 ||
                  window.confirm("确定要清空当前体质辨识进度并重新开始吗？")
                ) {
                  resetAssessment(true);
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#647b75] hover:bg-[#f2f7f5] hover:text-[#172b26]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">重置</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 pt-6 sm:px-6 sm:pt-10">
        <p className="mb-4 text-center text-xs font-medium text-[#547069]">
          {getTcmMilestone(answeredCount)}
        </p>

        <div className="relative overflow-hidden rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-sm sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c746e]">
                <span className="font-semibold text-[#3b7245]">
                  第 {currentQuestion.order} 题 / 共 {totalQuestions} 题
                </span>
                <div className="flex items-center gap-2">
                  {(currentQuestion.femaleText || currentQuestion.maleText) && (
                    <button
                      type="button"
                      onClick={() =>
                        setGender(gender === "female" ? "male" : "female")
                      }
                      className="rounded-md border border-[#cfe0cf] bg-[#eef6ea] px-2 py-0.5 text-[11px] font-medium text-[#2f5d38] hover:bg-[#dfeed8]"
                    >
                      当前：{gender === "female" ? "女性题干" : "男性题干"} · 点此切换
                    </button>
                  )}
                  <span>近一年来的日常身体感受</span>
                </div>
              </div>

              <h2 className="mt-5 min-h-[4rem] text-xl font-bold leading-snug text-[#172b26] sm:text-2xl">
                {questionDisplayText}
              </h2>

              <div className="mt-6 space-y-2.5">
                {scale.ratingOptions.map((opt) => {
                  const isSelected = selectedValue === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOption(opt.value)}
                      className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all duration-150 ${
                        isSelected
                          ? "border-[#3b7245] bg-[#eef6ea] text-[#172b26] shadow-xs ring-2 ring-[#3b7245]/20"
                          : "border-[#e1ece8] bg-[#fafdfb] text-[#28403a] hover:border-[#3b7245]/50 hover:bg-[#f4f9f1]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                            isSelected
                              ? "bg-[#3b7245] text-white"
                              : "bg-white text-[#4a635d] ring-1 ring-[#d7e5e0] group-hover:text-[#3b7245]"
                          }`}
                        >
                          {opt.value}
                        </span>
                        <div>
                          <div className="text-base font-semibold">
                            {opt.label}
                          </div>
                          <div className="text-xs text-[#5c746e]">
                            {opt.description}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                          isSelected
                            ? "border-[#3b7245] bg-[#3b7245] text-white"
                            : "border-[#c7dad3] bg-white"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {submitError && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="mt-7 flex items-center justify-between border-t border-[#e8f0ed] pt-5">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0 || submitting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5e3de] bg-white px-4 py-2 text-sm font-medium text-[#354d47] hover:bg-[#f2f7f5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              上一题
            </button>

            <span className="hidden text-[11px] text-[#78918a] sm:inline">
              快捷键：数字键 1–5 选择 · ← / → 切换题目
            </span>

            {allAnswered ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#3b7245] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2f5d38] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    正在辨识体质...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    提交并生成体质报告
                  </>
                )}
              </button>
            ) : currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5e3de] bg-white px-4 py-2 text-sm font-medium text-[#354d47] hover:bg-[#f2f7f5]"
              >
                下一题
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                定位未答题（剩余 {totalQuestions - answeredCount} 题）
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <DisclaimerBanner compact variant="tcm" />
        </div>
      </main>

      {/* 60 题答题卡抽屉 */}
      <AnimatePresence>
        {navOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavOpen(false)}
              className="fixed inset-0 bg-[#172b26]/30 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#e2ece8] px-5 py-4">
                <div>
                  <h3 className="text-base font-bold text-[#172b26]">
                    答题卡总览（{answeredCount} / {totalQuestions}）
                  </h3>
                  <p className="text-xs text-[#5c746e]">
                    点击任意题号可快速跳转修改选项
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNavOpen(false)}
                  className="rounded-lg p-1.5 text-[#5c746e] hover:bg-[#f2f7f5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center gap-4 border-b border-[#eef4f2] bg-[#f9fcfb] px-5 py-2.5 text-xs text-[#5c746e]">
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#3b7245]" />
                  已作答
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border-2 border-[#3b7245] bg-[#eef6ea]" />
                  当前题
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-[#d6e4df] bg-white" />
                  未作答
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                  {scale.questions.map((q, idx) => {
                    const isAnswered = answers[q.id] !== undefined;
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setDirection(idx > currentIndex ? 1 : -1);
                          setCurrentIndex(idx);
                          setNavOpen(false);
                        }}
                        className={`flex h-9 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                          isCurrent
                            ? "border-2 border-[#3b7245] bg-[#eef6ea] text-[#172b26]"
                            : isAnswered
                              ? "bg-[#3b7245] text-white hover:bg-[#2f5d38]"
                              : "border border-[#d8e6e1] bg-white text-[#5c746e] hover:border-[#3b7245]/50"
                        }`}
                      >
                        {q.order}
                      </button>
                    );
                  })}
                </div>
              </div>

              {firstUnansweredIndex >= 0 && (
                <div className="border-t border-[#e2ece8] p-4">
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(
                        firstUnansweredIndex > currentIndex ? 1 : -1
                      );
                      setCurrentIndex(firstUnansweredIndex);
                      setNavOpen(false);
                    }}
                    className="w-full rounded-xl bg-[#3b7245] py-2.5 text-sm font-semibold text-white hover:bg-[#2f5d38]"
                  >
                    跳转至第一道未答题（第 {firstUnansweredIndex + 1} 题）
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

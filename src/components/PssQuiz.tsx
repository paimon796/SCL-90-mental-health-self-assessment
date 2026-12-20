"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  RotateCcw,
  Sparkles,
  Gauge,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PSS_10_SCALE } from "@/lib/pss-engine";
import { usePssStore } from "@/store/pss-store";
import { saveLocalPssReport } from "@/lib/hub-reports";
import { formatDuration } from "@/lib/utils";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";

export function PssQuiz() {
  const router = useRouter();
  const {
    currentIndex,
    answers,
    elapsedSeconds,
    hasHydrated,
    setAnswer,
    setCurrentIndex,
    tickSecond,
    resetAssessment,
  } = usePssStore();

  const [direction, setDirection] = useState<1 | -1>(1);
  const [recentPicked, setRecentPicked] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scale = PSS_10_SCALE;
  const total = scale.questions.length;
  const currentQuestion = scale.questions[currentIndex] ?? scale.questions[0];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / total) * 100);
  const allAnswered = answeredCount === total;

  const firstUnansweredIndex = useMemo(() => {
    return scale.questions.findIndex((q) => answers[q.id] === undefined);
  }, [scale.questions, answers]);

  useEffect(() => {
    if (!hasHydrated || submitting) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") tickSecond();
    }, 1000);
    return () => clearInterval(interval);
  }, [hasHydrated, submitting, tickSecond]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelect = useCallback(
    (value: number) => {
      if (submitting) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      setAnswer(currentQuestion.id, value);
      setRecentPicked(value);
      setSubmitError(null);

      const isLast = currentIndex >= total - 1;
      if (!isLast) {
        timerRef.current = setTimeout(() => {
          setDirection(1);
          setCurrentIndex(currentIndex + 1);
          setRecentPicked(null);
        }, 200);
      } else {
        timerRef.current = setTimeout(() => setRecentPicked(null), 200);
      }
    },
    [
      submitting,
      currentQuestion.id,
      currentIndex,
      total,
      setAnswer,
      setCurrentIndex,
    ]
  );

  const goPrev = useCallback(() => {
    if (currentIndex <= 0) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setRecentPicked(null);
    setDirection(-1);
    setCurrentIndex(currentIndex - 1);
  }, [currentIndex, setCurrentIndex]);

  const goNext = useCallback(() => {
    if (currentIndex >= total - 1) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setRecentPicked(null);
    setDirection(1);
    setCurrentIndex(currentIndex + 1);
  }, [currentIndex, total, setCurrentIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submitting) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (["0", "1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handleSelect(Number(e.key));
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
  }, [submitting, handleSelect, goPrev, goNext]);

  const handleSubmit = () => {
    if (!allAnswered) {
      if (firstUnansweredIndex >= 0) {
        setDirection(firstUnansweredIndex > currentIndex ? 1 : -1);
        setCurrentIndex(firstUnansweredIndex);
      }
      setSubmitError(
        `还有 ${total - answeredCount} 道题未作答，已为您定位到第 ${firstUnansweredIndex + 1} 题。`
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const report = saveLocalPssReport(answers, Math.max(1, elapsedSeconds));
      resetAssessment();
      router.push(`/pss/report/?id=${encodeURIComponent(report.id)}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "生成压力报告失败，请重试"
      );
      setSubmitting(false);
    }
  };

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-[#4a635d]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#4a6799]" />
        正在加载压力快测...
      </div>
    );
  }

  const selectedValue = recentPicked ?? answers[currentQuestion.id];

  return (
    <div className="min-h-[calc(100vh-4rem)] pb-16">
      <div className="sticky top-16 z-20 border-b border-[#dce7e3] bg-white/92 backdrop-blur-md">
        <div className="h-1.5 w-full bg-[#e8eef5]">
          <motion.div
            className="h-full bg-[#4a6799]"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#edf2fa] px-2.5 py-1 text-xs font-semibold text-[#4a6799]">
              <Gauge className="h-3.5 w-3.5" />
              已完成 {answeredCount} / {total}（{progressPercent}%）
            </span>
            <span className="hidden items-center gap-1 text-xs text-[#5c746e] sm:inline-flex">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(elapsedSeconds)}
            </span>
            <span className="hidden items-center gap-1 text-xs text-[#5c746e] md:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#4a6799]" />
              本地防刷新自动保存
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (
                answeredCount === 0 ||
                window.confirm("确定要清空当前压力快测进度并重新开始吗？")
              ) {
                resetAssessment();
                setSubmitError(null);
              }
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#647b75] hover:bg-[#f2f7f5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 pt-7 sm:px-6 sm:pt-10">
        <p className="mb-4 text-center text-xs font-medium text-[#546880]">
          {scale.timeframeHint}
        </p>

        <div className="relative overflow-hidden rounded-3xl border border-[#dce7e3] bg-white p-6 shadow-sm sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.16 }}
            >
              <div className="flex items-center justify-between text-xs text-[#5c746e]">
                <span className="font-semibold text-[#4a6799]">
                  第 {currentQuestion.order} 题 / 共 {total} 题
                </span>
                <span>最近一个月（30 天）内</span>
              </div>

              <h2 className="mt-5 min-h-[4rem] text-xl font-bold leading-snug text-[#172b26] sm:text-2xl">
                {currentQuestion.text}
              </h2>

              <div className="mt-6 space-y-2.5">
                {scale.ratingOptions.map((opt) => {
                  const isSelected = selectedValue === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
                        isSelected
                          ? "border-[#4a6799] bg-[#edf2fa] text-[#172b26] ring-2 ring-[#4a6799]/20"
                          : "border-[#e1ece8] bg-[#fafdfb] text-[#28403a] hover:border-[#4a6799]/50 hover:bg-[#f4f7fc]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                            isSelected
                              ? "bg-[#4a6799] text-white"
                              : "bg-white text-[#4a635d] ring-1 ring-[#d7e5e0]"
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
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-[#4a6799] bg-[#4a6799] text-white"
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

          {/* 10 题迷你圆点快速定位条 */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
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
                  }}
                  title={`第 ${q.order} 题`}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                    isCurrent
                      ? "border-2 border-[#4a6799] bg-[#edf2fa] text-[#172b26]"
                      : isAnswered
                        ? "bg-[#4a6799] text-white hover:bg-[#3a5482]"
                        : "border border-[#d8e6e1] bg-white text-[#5c746e] hover:border-[#4a6799]/50"
                  }`}
                >
                  {q.order}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#e8f0ed] pt-5">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0 || submitting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5e3de] bg-white px-4 py-2 text-sm font-medium text-[#354d47] hover:bg-[#f2f7f5] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              上一题
            </button>

            <span className="hidden text-[11px] text-[#78918a] sm:inline">
              快捷键：数字键 0–4 选择 · ← / → 切换题目
            </span>

            {allAnswered ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#4a6799] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3a5482] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                生成压力快测报告
              </button>
            ) : currentIndex < total - 1 ? (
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
                定位未答题（剩余 {total - answeredCount} 题）
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <DisclaimerBanner compact variant="pss" />
        </div>
      </main>
    </div>
  );
}

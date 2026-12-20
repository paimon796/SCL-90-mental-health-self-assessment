"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface PssAssessmentState {
  currentIndex: number;
  answers: Record<number, number>;
  elapsedSeconds: number;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setAnswer: (questionId: number, score: number) => void;
  setCurrentIndex: (index: number) => void;
  tickSecond: () => void;
  resetAssessment: () => void;
}

export const usePssStore = create<PssAssessmentState>()(
  persist(
    (set) => ({
      currentIndex: 0,
      answers: {},
      elapsedSeconds: 0,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setAnswer: (questionId, score) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: score },
        })),
      setCurrentIndex: (index) =>
        set({ currentIndex: Math.max(0, Math.min(9, index)) }),
      tickSecond: () =>
        set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
      resetAssessment: () =>
        set({ currentIndex: 0, answers: {}, elapsedSeconds: 0 }),
    }),
    {
      name: "pss10-stress-progress-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentIndex: state.currentIndex,
        answers: state.answers,
        elapsedSeconds: state.elapsedSeconds,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

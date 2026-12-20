"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { TcmGender } from "@/lib/tcm-schema";

export interface TcmAssessmentState {
  gender: TcmGender;
  currentIndex: number;
  answers: Record<number, number>;
  elapsedSeconds: number;
  disclaimerAccepted: boolean;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setGender: (gender: TcmGender) => void;
  acceptDisclaimer: () => void;
  setAnswer: (questionId: number, score: number) => void;
  setCurrentIndex: (index: number) => void;
  tickSecond: () => void;
  resetAssessment: (keepDisclaimer?: boolean) => void;
}

export const useTcmStore = create<TcmAssessmentState>()(
  persist(
    (set) => ({
      gender: "female",
      currentIndex: 0,
      answers: {},
      elapsedSeconds: 0,
      disclaimerAccepted: false,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setGender: (gender) => set({ gender }),
      acceptDisclaimer: () => set({ disclaimerAccepted: true }),
      setAnswer: (questionId, score) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: score },
        })),
      setCurrentIndex: (index) =>
        set({ currentIndex: Math.max(0, Math.min(59, index)) }),
      tickSecond: () =>
        set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
      resetAssessment: (keepDisclaimer = true) =>
        set((state) => ({
          currentIndex: 0,
          answers: {},
          elapsedSeconds: 0,
          disclaimerAccepted: keepDisclaimer ? state.disclaimerAccepted : false,
        })),
    }),
    {
      name: "tcm-constitution-progress-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        gender: state.gender,
        currentIndex: state.currentIndex,
        answers: state.answers,
        elapsedSeconds: state.elapsedSeconds,
        disclaimerAccepted: state.disclaimerAccepted,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

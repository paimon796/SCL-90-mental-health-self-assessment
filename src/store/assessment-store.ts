"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface AssessmentState {
  sessionId: string | null;
  currentIndex: number;
  answers: Record<number, number>;
  elapsedSeconds: number;
  disclaimerAccepted: boolean;
  startedAt: string | null;
  lastUpdatedAt: string | null;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setSessionId: (id: string | null) => void;
  acceptDisclaimer: () => void;
  setAnswer: (questionId: number, score: number) => void;
  setCurrentIndex: (index: number) => void;
  tickSecond: () => void;
  resetAssessment: (keepDisclaimer?: boolean) => void;
}

export const useAssessmentStore = create<AssessmentState>()(
  persist(
    (set) => ({
      sessionId: null,
      currentIndex: 0,
      answers: {},
      elapsedSeconds: 0,
      disclaimerAccepted: false,
      startedAt: null,
      lastUpdatedAt: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setSessionId: (id) => set({ sessionId: id }),
      acceptDisclaimer: () =>
        set((state) => ({
          disclaimerAccepted: true,
          startedAt: state.startedAt ?? new Date().toISOString(),
        })),
      setAnswer: (questionId, score) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: score },
          startedAt: state.startedAt ?? new Date().toISOString(),
          lastUpdatedAt: new Date().toISOString(),
        })),
      setCurrentIndex: (index) =>
        set({
          currentIndex: Math.max(0, Math.min(89, index)),
          lastUpdatedAt: new Date().toISOString(),
        }),
      tickSecond: () =>
        set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
      resetAssessment: (keepDisclaimer = true) =>
        set((state) => ({
          sessionId: null,
          currentIndex: 0,
          answers: {},
          elapsedSeconds: 0,
          disclaimerAccepted: keepDisclaimer ? state.disclaimerAccepted : false,
          startedAt: null,
          lastUpdatedAt: null,
        })),
    }),
    {
      name: "scl90-assessment-progress-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessionId: state.sessionId,
        currentIndex: state.currentIndex,
        answers: state.answers,
        elapsedSeconds: state.elapsedSeconds,
        disclaimerAccepted: state.disclaimerAccepted,
        startedAt: state.startedAt,
        lastUpdatedAt: state.lastUpdatedAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

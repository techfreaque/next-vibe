"use client";

import { create } from "zustand";

/**
 * Shared chat UI state:
 * - open state of the model/skill selector popover, so any part of the chat
 *   (empty state, input, error bubbles, skill cards, first-run onboarding)
 *   can open or close it
 * - whether the first-run setup inside the selector is up, so other one-time
 *   dialogs (18+ consent) wait for it instead of stacking on top
 * - whether the chat waits for a model choice (its own cannot answer), so that
 *   sending opens the selector, and each mode a person picked for a new chat
 * - the paused model a send was held for, so that the selector says why
 */
interface ModelSelectorState {
  modelSelectorOpen: boolean;
  setModelSelectorOpen: (open: boolean) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  modelChoiceOpen: boolean;
  modelPicks: number;
  notePick: () => void;
  heldForPausedModel: string | null;
}

export const useModelSelectorState = create<ModelSelectorState>()((set) => ({
  modelSelectorOpen: false,
  setModelSelectorOpen: (open: boolean): void => {
    set({ modelSelectorOpen: open });
  },
  onboardingOpen: false,
  setOnboardingOpen: (open: boolean): void => {
    set({ onboardingOpen: open });
  },
  modelChoiceOpen: false,
  modelPicks: 0,
  heldForPausedModel: null,
  notePick: (): void => {
    set((state) => ({ modelPicks: state.modelPicks + 1 }));
  },
}));

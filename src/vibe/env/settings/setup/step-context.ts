import { createContext } from "react";

/** A screen shown as a setup step saves and moves on with one button. */
export const SetupStepContext = createContext<{
  onBack: () => void;
  onNext: () => void;
} | null>(null);

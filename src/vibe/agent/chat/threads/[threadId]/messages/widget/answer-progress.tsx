"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import { scopedTranslation } from "../i18n";
import { LoadingIndicator } from "./loading-indicator";

/** The running answer stands still until the person chooses. */
export function useWaitsForChoice(threadId: string): boolean {
  return useAIStreamStore((state) => state.choiceThreads.has(threadId));
}

/** What a running answer does while none of its rows shows it. */
export function AnswerProgress({
  threadId,
  locale,
}: {
  threadId: string;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const waitsForChoice = useWaitsForChoice(threadId);
  return (
    <LoadingIndicator
      label={
        waitsForChoice
          ? t("generationProgress.waitsForChoice")
          : t("generationProgress.thinking")
      }
      paused={waitsForChoice}
    />
  );
}

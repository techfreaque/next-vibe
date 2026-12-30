"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { useCallback } from "react";

import type { ChatMessage } from "../../../../db";
import { scopedTranslation } from "../i18n";
import { expectedFiles } from "./editor-files";
import { loadMessageAttachments } from "./load-message-attachments";
import { useMessageEditorStore } from "./use-message-editor-store";

/** Open the retry of a message, with its files, in every message view. */
export function useStartRetry(
  logger: EndpointLogger,
  locale: CountryLanguage,
): (message: ChatMessage) => Promise<void> {
  const startRetry = useMessageEditorStore((s) => s.startRetry);
  return useCallback(
    async (message) => {
      const files = await startRetry(message.id, () =>
        loadMessageAttachments(message, logger),
      );
      if (files && files.length < expectedFiles(message)) {
        toast({
          description: scopedTranslation
            .scopedT(locale)
            .t("widget.messageEditor.filesMissingRetry"),
          variant: "destructive",
        });
      }
    },
    [startRetry, logger, locale],
  );
}

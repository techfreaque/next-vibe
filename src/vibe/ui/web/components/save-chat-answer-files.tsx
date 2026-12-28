"use client";

import { Download } from "next-vibe/ui/components/icons/Download";
import type { JSX, RefObject } from "react";
import { useEffect, useState } from "react";

import { useTranslation } from "../../../core/i18n/core/client";
import { scopedTranslation } from "../i18n";
import { collectAnswerFiles, zipAnswerFiles } from "../lib/chat-answer-files";
import { downloadBinaryFile } from "../lib/download";
import { getCurrentOrigin } from "../lib/location";

export function SaveChatAnswerFiles({
  content,
}: {
  content: RefObject<HTMLDivElement | null>;
}): JSX.Element | null {
  const { locale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale);
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<"limit" | "unavailable" | "failed">();
  useEffect(() => {
    const element = content.current;
    const origin = getCurrentOrigin();
    if (!element || !origin) {
      return undefined;
    }
    const update = (): void => {
      setAvailable(collectAnswerFiles(element, origin).length >= 2);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(element, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href", "src"],
    });
    return (): void => observer.disconnect();
  }, [content]);

  const save = async (): Promise<void> => {
    const element = content.current;
    const origin = getCurrentOrigin();
    if (busy || !element || !origin) {
      return;
    }
    const files = collectAnswerFiles(element, origin);
    if (files.length < 2) {
      return;
    }
    setBusy(true);
    setRefusal(undefined);
    try {
      const result = await zipAnswerFiles(files);
      if (result.status === "ok") {
        downloadBinaryFile("chat-files.zip", result.bytes, "application/zip");
      } else {
        setRefusal(result.status);
      }
    } catch {
      setRefusal("failed");
    } finally {
      setBusy(false);
    }
  };

  if (!available) {
    return null;
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => void save()}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
      >
        <Download className="size-3.5" aria-hidden="true" />
        {busy ? t("answerFiles.preparing") : t("answerFiles.save")}
      </button>
      {refusal && (
        <p role="status" className="mt-1 text-sm text-muted-foreground">
          {t(`answerFiles.${refusal}`)}
        </p>
      )}
    </div>
  );
}

/**
 * Custom Widget for Skill Export
 * Shows the rendered PNG character card preview, PNG/JSON download buttons,
 * JSON preview, and a copy button.
 * CLI: `downloadBinaryFile` / `downloadFile` write the card to ~/Downloads.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { Image } from "next-vibe/ui/components/image";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import { downloadBinaryFile, downloadFile } from "next-vibe/ui/lib/download";
import {
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useCallback, useMemo, useState } from "react";

import type definition from "./definition";

export function SkillExportContainer(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const [copied, setCopied] = useState(false);

  const card = value?.card;
  const fileName = value?.fileName;
  const pngFileName = value?.pngFileName;
  const pngBase64 = value?.pngBase64;

  const pngPreviewSrc = useMemo(
    () => (pngBase64 ? `data:image/png;base64,${pngBase64}` : null),
    [pngBase64],
  );

  const handleDownloadPng = useCallback((): void => {
    if (!pngBase64 || !pngFileName) {
      return;
    }
    const binary = atob(pngBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    downloadBinaryFile(pngFileName, bytes, "image/png");
  }, [pngBase64, pngFileName]);

  const handleDownloadJson = useCallback((): void => {
    if (card && fileName) {
      downloadFile(fileName, card, "application/json");
    }
  }, [card, fileName]);

  const handleCopy = useCallback((): void => {
    if (!card) {
      return;
    }
    void copyToClipboard(card, logger).then((copiedOk) => {
      if (!copiedOk) {
        logger.warn("Clipboard write failed", {
          component: "SkillExportContainer",
          textLength: card.length,
        });
        return undefined;
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return undefined;
    });
  }, [card, logger]);

  if (!card || !fileName) {
    return <Div />;
  }

  return (
    <Div className="flex flex-col gap-4 p-4">
      <Div className="flex flex-col gap-1 text-sm text-muted-foreground">
        <Span>{t("get.widget.intro")}</Span>
        <Span className="text-xs">{t("get.widget.included")}</Span>
      </Div>

      <Div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
        {pngPreviewSrc ? (
          <Image
            src={pngPreviewSrc}
            alt={value.name}
            width={80}
            height={120}
            unoptimized
            className="h-[120px] w-[80px] shrink-0 rounded-lg border object-cover shadow-sm"
          />
        ) : (
          <Span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-background">
            <FileText className="h-5 w-5 text-muted-foreground" />
          </Span>
        )}
        <Div className="flex min-w-0 flex-col gap-1">
          <Span className="truncate font-semibold">{value.name}</Span>
          {pngFileName && (
            <Span className="truncate font-mono text-xs text-muted-foreground">
              {pngFileName}
            </Span>
          )}
          <Span className="truncate font-mono text-xs text-muted-foreground">
            {fileName}
          </Span>
          {pngBase64 && (
            <Span className="text-xs text-muted-foreground">
              {t("get.widget.pngHint")}
            </Span>
          )}
        </Div>
      </Div>

      <Pre className="max-h-48 overflow-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words">
        {card}
      </Pre>

      <Div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleCopy}>
          {copied ? (
            <Check className="mr-2 h-4 w-4" />
          ) : (
            <Copy className="mr-2 h-4 w-4" />
          )}
          {copied ? t("get.widget.copied") : t("get.widget.copy")}
        </Button>
        <Button type="button" variant="outline" onClick={handleDownloadJson}>
          <Download className="mr-2 h-4 w-4" />
          {t("get.widget.downloadJson")}
        </Button>
        {pngBase64 && pngFileName && (
          <Button type="button" onClick={handleDownloadPng}>
            <ImageIcon className="mr-2 h-4 w-4" />
            {t("get.widget.downloadPng")}
          </Button>
        )}
      </Div>
    </Div>
  );
}

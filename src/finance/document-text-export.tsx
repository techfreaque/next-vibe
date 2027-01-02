"use client";

import { parseError } from "next-vibe/core/utils/parse-error";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  downloadBinaryFile,
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import {
  useWidgetLocale,
  useWidgetLogger,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { createContext, type JSX, useContext, useState } from "react";

import { scopedTranslation } from "./i18n";

const XLSX_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Hears the name of each file saved below it: the browser makes it, no call. */
export const DocumentSavedContext = createContext<
  ((filename: string) => void) | undefined
>(undefined);

interface DocumentTextExportProps {
  filename: string;
  content: string;
  mimeType: string;
  downloadLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyErrorLabel: string;
  downloadedMessage?: string;
  variant?: "default" | "outline";
}

export function DocumentTextExportButton({
  filename,
  content,
  mimeType,
  downloadLabel,
  copyLabel,
  copiedLabel,
  copyErrorLabel,
  downloadedMessage,
  variant = "default",
}: DocumentTextExportProps): JSX.Element {
  const logger = useWidgetLogger();
  const onSaved = useContext(DocumentSavedContext);
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  // A table is offered as the Excel file, with the CSV beside it for programs.
  const table = mimeType.startsWith("text/csv") && supportsTextFileDownload;
  const [lastCopy, setLastCopy] = useState<{
    content: string;
    copied: boolean;
  }>();
  const [lastDownload, setLastDownload] = useState<{
    filename: string;
    content: string;
  }>();
  const downloadExcel = async (): Promise<void> => {
    const { csvToXlsx } = await import("./spreadsheet");
    const workbook = filename.replace(/\.csv$/u, ".xlsx");
    downloadBinaryFile(workbook, csvToXlsx(content), XLSX_TYPE);
    onSaved?.(workbook);
  };
  const handleClick = async (): Promise<void> => {
    if (supportsTextFileDownload) {
      downloadFile(filename, content, mimeType);
      onSaved?.(filename);
      if (downloadedMessage) {
        setLastDownload({ filename, content });
      }
      return;
    }
    try {
      const copied = await copyToClipboard(content, logger);
      setLastCopy({ content, copied });
    } catch (error) {
      logger.error("Could not copy document text", parseError(error));
      setLastCopy({ content, copied: false });
    }
  };
  const label =
    lastCopy !== undefined && lastCopy.content === content
      ? lastCopy.copied
        ? copiedLabel
        : copyErrorLabel
      : copyLabel;
  const plain = (
    <Button
      type="button"
      size="sm"
      variant={table ? "ghost" : variant}
      onClick={() => void handleClick()}
    >
      {table ? null : supportsTextFileDownload ? (
        <Download className="h-4 w-4" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
      {table ? "CSV" : supportsTextFileDownload ? downloadLabel : label}
    </Button>
  );
  const button = table ? (
    <Div className="flex flex-row flex-wrap items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant={variant}
        onClick={() => void downloadExcel()}
      >
        <Download className="h-4 w-4" />
        {t("export.excel")}
      </Button>
      {plain}
    </Div>
  ) : (
    plain
  );
  return downloadedMessage ? (
    <Div className="flex flex-col items-start gap-2">
      {button}
      <P
        aria-live="polite"
        className="text-sm text-muted-foreground empty:hidden"
      >
        {lastDownload?.filename === filename && lastDownload.content === content
          ? downloadedMessage
          : null}
      </P>
    </Div>
  ) : (
    button
  );
}

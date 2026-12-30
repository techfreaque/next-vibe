"use client";

import { parseError } from "next-vibe/core/utils/parse-error";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { Download } from "next-vibe/ui/components/icons/Download";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  downloadFile,
  supportsTextFileDownload,
} from "next-vibe/ui/lib/download";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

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
  const [lastCopy, setLastCopy] = useState<{
    content: string;
    copied: boolean;
  }>();
  const [lastDownload, setLastDownload] = useState<{
    filename: string;
    content: string;
  }>();
  const handleClick = async (): Promise<void> => {
    if (supportsTextFileDownload) {
      downloadFile(filename, content, mimeType);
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
  const button = (
    <Button
      type="button"
      size="sm"
      variant={variant}
      onClick={() => void handleClick()}
    >
      {supportsTextFileDownload ? (
        <Download className="h-4 w-4" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
      {supportsTextFileDownload ? downloadLabel : label}
    </Button>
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

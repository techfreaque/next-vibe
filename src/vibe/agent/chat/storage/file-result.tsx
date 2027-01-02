"use client";

/**
 * A file a tool made, with its name and Download: the box of that tool in an
 * answer, beside `MediaResult` for what can be shown itself.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Span } from "next-vibe/ui/components/span";
import { downloadFromUrl } from "next-vibe/ui/lib/download";
import type { JSX } from "react";

import { formatBytes } from "../../cortex/_shared/format-bytes";
import { scopedTranslation } from "../threads/[threadId]/messages/i18n";

export interface ResultFileRow {
  path: string;
  downloadUrl: string;
  size?: number;
}

export function FileResults({
  files,
  locale,
}: {
  files: readonly ResultFileRow[];
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col gap-3 p-3">
      {files.map(({ path, downloadUrl, size }) => {
        const name =
          path.split("/").findLast((segment) => segment.length > 0) ?? path;
        return (
          <Div key={path} className="flex items-center gap-3">
            <Div className="rounded-full bg-muted p-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
            </Div>
            <Div className="flex min-w-0 flex-1 flex-col">
              <Span className="truncate text-sm font-medium">{name}</Span>
              {size === undefined ? null : (
                <Span className="truncate font-mono text-xs text-muted-foreground">
                  {formatBytes(size)}
                </Span>
              )}
            </Div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 gap-1"
              onClick={() => downloadFromUrl(name, downloadUrl)}
              data-testid="file-result-download"
            >
              <Download className="h-3.5 w-3.5" />
              {t("widget.common.generatedMediaActions.download")}
            </Button>
          </Div>
        );
      })}
    </Div>
  );
}

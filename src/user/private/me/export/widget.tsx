/**
 * Export My Data Widget
 * Download buttons for the JSON archive and the Markdown summary.
 */

"use client";

import {
  exportFileUrl,
  type ExportFormat,
} from "next-vibe/core/route/export-link";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { downloadFile, downloadFromUrl } from "next-vibe/ui/lib/download";
import type { JSX } from "react";

import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "../../../../vibe/unified-ui/_shared/use-widget-context";
import endpoints from "./definition";

export function ExportMyDataWidget(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const locale = useWidgetLocale();

  const download = (format: ExportFormat): void => {
    const json = format === "json";
    if (value?.json) {
      downloadFile(
        json ? value.jsonFilename : value.markdownFilename,
        json ? value.json : value.markdown,
        json ? "application/json" : "text/markdown",
      );
      return;
    }
    downloadFromUrl("", exportFileUrl(endpoints.GET.path, format, locale));
  };

  return (
    <WidgetShell layout="page" className="gap-3">
      <Div className="text-xs text-muted-foreground">
        {t("get.widget.intro")}
      </Div>
      <Div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => download("json")}
        >
          <Download className="h-3.5 w-3.5 mr-1.5" />
          {t("get.widget.downloadJson")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => download("markdown")}
        >
          <Download className="h-3.5 w-3.5 mr-1.5" />
          {t("get.widget.downloadMarkdown")}
        </Button>
      </Div>
    </WidgetShell>
  );
}

/**
 * "Export CSV" action for the credit history views. Fetches the export
 * endpoint with the view's current scope and filters and downloads the file.
 * Web and native only: text surfaces call `credits-export` directly.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Span } from "next-vibe/ui/components/span";
import { downloadFile } from "next-vibe/ui/lib/download";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { type JSX, useState } from "react";

import { PageError } from "@/subscription/create/plans-page/page-error";

import { CREDIT_EXPORT_MAX_ROWS, CSV_MIME_TYPE } from "./csv";
import exportDefinition, {
  type CreditsExportGetRequestOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export type CreditExportScope = CreditsExportGetRequestOutput;

export function CreditHistoryExportButton({
  scope,
  user,
  logger,
  locale,
  large = false,
}: {
  scope: CreditExportScope;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Bigger text and tap target for customer pages. */
  large?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [busy, setBusy] = useState(false);
  // An answer counts for the filters it was asked with, not for the next ones.
  const [answer, setAnswer] = useState<{
    scope: string;
    text: string;
    failed: boolean;
  } | null>(null);
  const scopeKey = JSON.stringify(scope);
  const shown = answer?.scope === scopeKey ? answer : null;

  const handleExport = (): void => {
    setBusy(true);
    setAnswer(null);
    void (async (): Promise<void> => {
      const result = await apiClient.fetch(
        exportDefinition.GET,
        logger,
        user,
        scope,
        undefined,
        locale,
      );
      setBusy(false);
      if (!result.success) {
        setAnswer({
          scope: scopeKey,
          text: result.message ?? t("get.widget.failed"),
          failed: true,
        });
        return;
      }
      if (result.data.rowCount === 0) {
        setAnswer({
          scope: scopeKey,
          text: t("get.widget.empty"),
          failed: false,
        });
        return;
      }
      downloadFile(result.data.fileName, result.data.csv, CSV_MIME_TYPE);
      if (result.data.truncated) {
        setAnswer({
          scope: scopeKey,
          text: t("get.widget.truncated", {
            max: new Intl.NumberFormat(stableIntlLocale(locale)).format(
              CREDIT_EXPORT_MAX_ROWS,
            ),
          }),
          failed: false,
        });
      }
    })();
  };

  return (
    <Div className="flex min-w-0 flex-wrap items-center gap-2">
      {shown?.failed && (
        <PageError message={shown.text} className="basis-full" />
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={large ? "h-10 px-3.5 text-[15px]" : undefined}
        disabled={busy}
        onClick={handleExport}
      >
        <Download className="mr-2 h-4 w-4" />
        {busy ? t("get.widget.exporting") : t("get.widget.button")}
      </Button>
      {shown && !shown.failed && (
        <Span
          className={
            large
              ? "text-[15px] text-muted-foreground"
              : "text-xs text-muted-foreground"
          }
        >
          {shown.text}
        </Span>
      )}
    </Div>
  );
}

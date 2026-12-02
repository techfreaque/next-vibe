/**
 * "Export CSV" action for the credit history views. Fetches the export
 * endpoint with the view's current scope and filters and downloads the file.
 * Web and native only: text surfaces call `credits-export` directly.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Span } from "next-vibe/ui/components/span";
import { downloadFile } from "next-vibe/ui/lib/download";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { type JSX, useState } from "react";

import type { CreditTransactionTypeValue } from "../../enum";
import { CREDIT_EXPORT_MAX_ROWS, CSV_MIME_TYPE } from "./csv";
import exportDefinition from "./definition";
import { scopedTranslation } from "./i18n";

export interface CreditExportScope {
  targetUserId?: string;
  targetLeadId?: string;
  typeFilter?: typeof CreditTransactionTypeValue;
  from?: string;
  to?: string;
}

export function CreditHistoryExportButton({
  scope,
  user,
  logger,
  locale,
}: {
  scope: CreditExportScope;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const handleExport = (): void => {
    setBusy(true);
    setNote(null);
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
        setNote(result.message ?? t("get.widget.failed"));
        return;
      }
      if (result.data.rowCount === 0) {
        setNote(t("get.widget.empty"));
        return;
      }
      downloadFile(result.data.fileName, result.data.csv, CSV_MIME_TYPE);
      setNote(
        result.data.truncated
          ? t("get.widget.truncated", {
              max: new Intl.NumberFormat(locale).format(CREDIT_EXPORT_MAX_ROWS),
            })
          : null,
      );
    })();
  };

  return (
    <Div className="flex min-w-0 flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={handleExport}
      >
        <Download className="mr-2 h-4 w-4" />
        {busy ? t("get.widget.exporting") : t("get.widget.button")}
      </Button>
      {note && <Span className="text-xs text-muted-foreground">{note}</Span>}
    </Div>
  );
}

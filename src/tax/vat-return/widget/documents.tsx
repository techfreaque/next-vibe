"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useId, useState } from "react";

import { TaxReportDirection } from "../../report/enum";
import type definition from "../definition";
import type { VatReturnResponseOutput } from "../definition";
import type { TaxVatReturnT } from "../i18n";
import { openTaxDocument } from "./open-document";

type Document = NonNullable<VatReturnResponseOutput["documents"]>[number];

export function vatDocumentLabel(
  sourceRow: Document,
  t: TaxVatReturnT,
): string {
  if (sourceRow.kind === "tillSale") {
    return t("warnings.direction.posSales");
  }
  if (sourceRow.direction === TaxReportDirection.CREDIT_NOTES) {
    return t("reconciliation.document.creditNote");
  }
  return t(`reconciliation.document.${sourceRow.kind}`);
}

export function VatDocuments({
  documents,
  currency,
}: {
  documents: Document[];
  currency: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(20);
  const search = query.trim().toLocaleLowerCase();
  const matches = documents.filter((sourceRow) =>
    (sourceRow.reference ?? "").toLocaleLowerCase().includes(search),
  );

  return (
    <Div className="flex flex-col gap-3">
      <Div className="flex flex-col gap-1">
        <H2 className="text-base font-semibold">{t("workflow.documents")}</H2>
        <P className="text-sm text-muted-foreground">{t("workflow.scope")}</P>
      </Div>
      {interactive && documents.length > 0 && (
        <Div className="max-w-sm">
          <Label htmlFor={searchId}>{t("workflow.search")}</Label>
          <Input
            id={searchId}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(20);
            }}
          />
        </Div>
      )}
      {matches.length === 0 ? (
        <P className="rounded-lg border p-4 text-sm">{t("workflow.empty")}</P>
      ) : (
        <Div className="divide-y rounded-lg border bg-card">
          {matches
            .slice(0, interactive ? limit : matches.length)
            .map((sourceRow) => {
              const { id, kind, direction, date, rate, treatment } = sourceRow;
              const label = vatDocumentLabel(sourceRow, t);
              const title = sourceRow.reference ?? label;
              return (
                <Div
                  key={`${id}-${date}-${direction}-${rate}-${sourceRow.reference}`}
                  className="flex flex-wrap items-start justify-between gap-2 p-3"
                >
                  <Div className="flex min-w-0 flex-1 flex-col items-start">
                    {interactive ? (
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto min-h-8 max-w-full whitespace-normal break-all p-0 text-start"
                        onClick={() =>
                          void openTaxDocument(navigation, kind, id)
                        }
                      >
                        {title}
                      </Button>
                    ) : (
                      <Span>{title}</Span>
                    )}
                    <Span className="text-xs text-muted-foreground">
                      {sourceRow.reference ? `${label} · ` : ""}
                      {formatDocDate(date, locale)}
                    </Span>
                    {treatment !== "included" && (
                      <Span className="text-xs text-muted-foreground">
                        {t(`workflow.${treatment}`)}
                      </Span>
                    )}
                  </Div>
                  <Div className="flex shrink-0 flex-col items-end">
                    <Span className="text-sm font-semibold tabular-nums">
                      {formatMoney(sourceRow.taxAmount, currency, locale)}
                    </Span>
                    <Span className="text-xs text-muted-foreground">
                      {rate === null
                        ? t("workflow.tax")
                        : formatPercent(rate, locale)}
                    </Span>
                  </Div>
                </Div>
              );
            })}
        </Div>
      )}
      {interactive && matches.length > limit && (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => setLimit(limit + 20)}
        >
          {t("workflow.more")}
        </Button>
      )}
    </Div>
  );
}

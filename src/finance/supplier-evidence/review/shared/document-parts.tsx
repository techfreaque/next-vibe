"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Pre } from "next-vibe/ui/components/pre";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { ReviewDocumentTypeDB, type ReviewItemDto } from "../enum";
import { scopedTranslation, type SupplierReviewTranslationKey } from "../i18n";
import { reasonTexts } from "./reasons";

const FIELD_LABELS: Readonly<Record<string, SupplierReviewTranslationKey>> = {
  documentType: "fields.documentType",
  supplierName: "fields.supplierName",
  supplierVatNumber: "fields.supplierVatNumber",
  supplierRegistrationNumber: "fields.supplierRegistrationNumber",
  supplierIban: "fields.supplierIban",
  buyerVatNumber: "fields.supplierVatNumber",
  documentNumber: "fields.documentNumber",
  issueDate: "fields.issueDate",
  dueDate: "fields.dueDate",
  currency: "fields.currency",
  subtotal: "fields.subtotal",
  taxAmount: "fields.taxAmount",
  totalAmount: "fields.totalAmount",
  lines: "resolve.linesSection",
  extractedLines: "resolve.linesSection",
};

/** Below this share a field deserves a second look. */
const CERTAIN = 0.85;

type Part = { item: ReviewItemDto };

/** What to look at before this document becomes a bill. */
export function DocumentProblems({ item }: Part): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const problems = reasonTexts(
    item.uncertaintyReasons.filter(
      (reason) =>
        reason !== "possible_duplicate" ||
        item.duplicateCandidateBillIds.length === 0,
    ),
    t,
  );
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId } }),
    );
  };
  return (
    <>
      {item.duplicateCandidateBillIds.length > 0 ? (
        <ResultBanner variant="warning" title={t("resolve.duplicate")}>
          {interactive ? (
            <Div className="mt-1 flex flex-wrap gap-2">
              {item.duplicateCandidateBillIds.map((billId) => (
                <Button
                  key={billId}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openBill(billId)}
                >
                  {t("resolve.openDuplicate")}
                </Button>
              ))}
            </Div>
          ) : null}
        </ResultBanner>
      ) : null}
      {problems.length > 0 ? (
        <ResultBanner
          variant="warning"
          title={t("resolve.problems")}
          message={problems.join(" · ")}
        />
      ) : null}
    </>
  );
}

function tax(rate: number): string {
  return `${Math.round(rate * 1000) / 10} %`;
}

/** The lines of the document, a table on wide screens and cards on phones. */
export function DocumentLines({ item }: Part): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const money = (amount: number): string =>
    item.currency ? formatMoney(amount, item.currency, locale) : String(amount);
  if (item.extractedLines.length === 0) {
    return (
      <P className="text-sm text-muted-foreground">{t("resolve.noLines")}</P>
    );
  }
  return (
    <RecordTable
      label={t("resolve.linesSection")}
      compact={
        <Div className="divide-y rounded-lg border">
          {item.extractedLines.map((line, index) => (
            <Div
              key={`${line.description}-${String(index)}`}
              className="flex items-start justify-between gap-3 p-3"
            >
              <Div className="flex min-w-0 flex-col">
                <Span className="font-medium wrap-anywhere">
                  {line.description}
                </Span>
                <Span className="text-xs text-muted-foreground">
                  {`${line.quantity} × ${money(line.unitPrice)} · ${t("fields.taxAmount")} ${tax(line.taxRate)}`}
                </Span>
              </Div>
              <Span className="shrink-0 font-medium tabular-nums">
                {money(line.lineTotal)}
              </Span>
            </Div>
          ))}
        </Div>
      }
      columns={[
        { id: "description", label: t("fields.lineDescription") },
        { id: "quantity", label: t("fields.quantity"), numeric: true },
        { id: "unitPrice", label: t("fields.unitPrice"), numeric: true },
        { id: "tax", label: t("fields.taxAmount"), numeric: true },
        { id: "total", label: t("fields.totalAmount"), numeric: true },
      ]}
      rows={item.extractedLines.map((line, index) => ({
        id: `${line.description}-${String(index)}`,
        cells: {
          description: line.description,
          quantity: String(line.quantity),
          unitPrice: money(line.unitPrice),
          tax: tax(line.taxRate),
          total: money(line.lineTotal),
        },
      }))}
    />
  );
}

/** For the curious: where each value came from, what was changed, the file. */
export function DocumentOrigin({ item }: Part): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const label = (name: string): string => {
    const key = FIELD_LABELS[name];
    return key ? t(key) : name;
  };
  const shown = (value: string | null): string => {
    const documentType = ReviewDocumentTypeDB.find((type) => type === value);
    return documentType ? t(documentType) : (value ?? "-");
  };
  return (
    <Details className="rounded-lg border px-4 py-3">
      <Summary className="cursor-pointer text-sm font-medium">
        {t("resolve.fieldConfidenceSection")}
      </Summary>
      <Div className="mt-4 flex flex-col gap-4">
        <DetailGrid columns={3}>
          {Object.entries(item.fieldConfidences).map(([name, entry]) => (
            <DetailField
              key={name}
              label={label(name)}
              value={
                <Div className="flex flex-wrap items-center gap-1.5">
                  <Span className="text-sm">
                    {t(`provenance.${entry.provenance}`)}
                  </Span>
                  {entry.score < CERTAIN ? (
                    <Badge variant="outline">
                      {t("resolve.confidenceLabel", {
                        percent: Math.round(entry.score * 100),
                      })}
                    </Badge>
                  ) : null}
                </Div>
              }
            />
          ))}
        </DetailGrid>
        {item.correctionHistory.length > 0 ? (
          <SectionGroup title={t("resolve.correctionsSection")}>
            {item.correctionHistory.map((entry, index) => (
              <Div
                key={`${entry.field}-${entry.correctedAt}-${String(index)}`}
                className="py-1 text-sm"
              >
                <P className="font-medium">
                  {`${label(entry.field)}: ${shown(entry.before)} → ${shown(entry.after)}`}
                </P>
                <P className="text-xs text-muted-foreground">
                  {`${entry.reason} · ${formatDocDate(entry.correctedAt, locale)}`}
                </P>
              </Div>
            ))}
          </SectionGroup>
        ) : null}
        {item.rawPayloadText ? (
          <SectionGroup title={t("resolve.originalPayloadSection")}>
            <P className="text-xs break-all text-muted-foreground">
              {[item.sourceFilename, `SHA-256 ${item.sourceSha256}`]
                .filter(Boolean)
                .join(" · ")}
            </P>
            <Pre className="max-h-80 overflow-auto rounded-md border bg-muted/40 p-3 text-xs">
              {item.rawPayloadText}
            </Pre>
          </SectionGroup>
        ) : null}
      </Div>
    </Details>
  );
}

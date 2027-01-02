"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { ExternalLink } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useAddressTab } from "next-vibe/unified-ui/hooks/use-address-state";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useId, useState } from "react";

import {
  ReportCompanyPicker,
  ReportMenu,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { DocumentTextExportButton } from "@/finance/document-text-export";

import type definition from "./definition";
import type { VatReturnResponseOutput } from "./definition";
import { VatXmlValidation } from "./enum";
import { recentVatPeriods } from "./period";
import { VatReconciliationWidget } from "./reconciliation-widget";
import { VatAdviser } from "./widget/adviser";
import { VatDocuments } from "./widget/documents";

type VatReturnLine = NonNullable<VatReturnResponseOutput["lines"]>[number];

const elster = { name: "ELSTER", url: "https://www.elster.de/eportal/start" };
const finanzOnline = {
  name: "FinanzOnline",
  url: "https://finanzonline.bmf.gv.at/fon/",
};
const taxPortalByFormat: Record<
  VatReturnResponseOutput["filingFormat"],
  { name: string; url: string } | null
> = {
  DE_USTVA: elster,
  DE_UST_ANNUAL: elster,
  DE_EUR_SMALL_BUSINESS: elster,
  AT_UVA: finanzOnline,
  AT_EA_SMALL_BUSINESS: finanzOnline,
  SK_DPH: {
    name: "Finančná správa",
    url: "https://www.financnasprava.sk/sk/elektronicke-sluzby/verejne-sluzby/prihlasenie-na-portal",
  },
  GENERIC_VAT: null,
};

const VIEWS = ["overview", "documents", "adviser"] as const;

export function VatReturnWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const result = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  // To look at only: the form is what there is to see.
  const responseOnly = useWidgetResponseOnly();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const response = useWidgetResponse();
  const companyId = form.watch("companyId");
  const period = form.watch("period");
  const [periodReference] = useState(() => new Date());
  const [view, setView] = useAddressTab(VIEWS, "overview", "view");
  const periodId = useId();
  const periodError = Boolean(form.formState.errors.period);
  const [showXml, setShowXml] = useState(false);

  const companyResult =
    result?.returnCompanyId &&
    (!companyId || result.returnCompanyId === companyId)
      ? result
      : undefined;
  const prepared =
    !period || companyResult?.returnPeriod === period
      ? companyResult
      : undefined;
  const periods = recentVatPeriods(
    periodReference,
    15,
    companyResult?.annualReturn,
  );
  const money = (value: number): string =>
    formatMoney(value, prepared?.currency ?? "EUR", locale);
  const monthName = new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "long",
  });

  const openLedgerVat = (): void => {
    void import("@/chart-of-accounts/reports/tax-report/definition").then(
      ({ default: routes }) =>
        navigation.push(routes.GET, {
          data: {
            companyId: companyId || prepared?.returnCompanyId,
            ...(prepared
              ? {
                  from: new Date(prepared.periodFrom),
                  to: new Date(prepared.periodTo),
                }
              : {}),
          },
        }),
    );
  };

  const openFilings = (): void => {
    if (!prepared) {
      return;
    }
    void import("../filings/definition").then(({ default: filings }) =>
      navigation.push(filings.GET, {
        data: {
          companyId: prepared.returnCompanyId,
          period: prepared.returnPeriod,
        },
      }),
    );
  };

  const openJournal = (): void => {
    void import("@/chart-of-accounts/journal/list/definition").then(
      ({ default: routes }) =>
        navigation.push(routes.GET, {
          data: {
            companyId: companyId || prepared?.returnCompanyId,
            dateFrom: prepared?.periodFrom,
            dateTo: prepared?.periodTo,
          },
        }),
    );
  };

  const periodLabel = (value: string): string => {
    const [year, part] = value.split("-");
    if (!year || !part) {
      return value;
    }
    if (part.startsWith("Q")) {
      return t("period.quarter", { quarter: part.slice(1), year });
    }
    return t("period.month", {
      month: monthName.format(
        new Date(Date.UTC(Number(year), Number(part) - 1, 15)),
      ),
      year,
    });
  };

  const formatKey = prepared?.filingFormat ?? "GENERIC_VAT";
  // German and Austrian forms keep their official line text: a viewer in
  // another language sees it under the translated meaning, as typed into
  // ELSTER / FinanzOnline.
  const officialForm =
    (formatKey.startsWith("DE_") || formatKey.startsWith("AT_")) &&
    !locale.startsWith("de");
  const lineMeaning = (line: VatReturnLine): string =>
    line.key
      ? t(`lines.form.${line.key}`, { rate: line.rate ?? 0 })
      : (line.label ?? line.line);
  const portal = taxPortalByFormat[formatKey];
  const headline = prepared?.headline;
  // A year is settled after the advance payments, which only the tax office knows.
  const yearly = formatKey === "DE_UST_ANNUAL";
  const balanceLabel =
    headline &&
    t(
      yearly
        ? "lines.form.deKz816"
        : headline.netDue < 0
          ? "headline.refund"
          : headline.netDue === 0
            ? "workflow.noPayment"
            : "headline.netDue",
    );
  const selectedPeriod = period ?? prepared?.returnPeriod;
  const periodTitle = selectedPeriod ? periodLabel(selectedPeriod) : "";
  const visibleView = !interactive
    ? "overview"
    : view === "documents" && !prepared?.documents
      ? "overview"
      : view;
  const omittedRows = prepared?.warnings.find(
    ({ code }) => code === "warnings.unmappedRates",
  )?.rows;
  const omittedTax =
    omittedRows?.reduce((total, row) => total + row.taxAmount, 0) ?? 0;
  const formatWarning = (
    warning: VatReturnResponseOutput["warnings"][number],
  ): string => t(warning.code, { count: warning.count ?? 0 });
  const hasBaseColumn =
    prepared?.lines.some((line) => line.base !== undefined) ?? false;
  const visibleLines = (prepared?.lines ?? []).filter(
    (line) =>
      line.amount !== 0 ||
      (line.base !== undefined && line.base !== 0) ||
      line.isTotal === true,
  );
  const allZero =
    (prepared?.lines ?? []).every(
      (line) => line.amount === 0 && (line.base ?? 0) === 0,
    ) ?? true;
  const xmlValidated = prepared?.xmlValidation === VatXmlValidation.VALID;
  const forPortal = prepared?.xmlValidation === VatXmlValidation.PORTAL_UPLOAD;
  const hasXmlExport =
    (xmlValidated ||
      forPortal ||
      prepared?.xmlValidation === VatXmlValidation.DRAFT_ONLY) &&
    Boolean(prepared?.kvXml && prepared?.kvFileName);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={visibleView === "overview" ? t("description") : undefined}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive ? (
            <ReportMenu
              current="vatReturn"
              companyId={companyId || prepared?.returnCompanyId}
            />
          ) : undefined
        }
      />
      {interactive && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          <ReportCompanyPicker
            label={t("company.label")}
            selectedId={companyId}
            reportId={prepared?.returnCompanyId}
            reportName={prepared?.returnCompanyName}
            onChange={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
          <Div className="flex flex-col gap-1.5">
            <Label htmlFor={periodId} className="text-sm font-medium">
              {t("period.label")}
            </Label>
            <Select
              value={selectedPeriod}
              onValueChange={(value: string) =>
                form.setValue("period", value, { shouldDirty: true })
              }
            >
              <SelectTrigger
                id={periodId}
                aria-invalid={periodError}
                aria-describedby={periodError ? `${periodId}-error` : undefined}
                className="w-full @xl:w-64"
              >
                <SelectValue>{periodTitle}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {periods.map((value) => (
                  <SelectItem key={value} value={value}>
                    {periodLabel(value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {periodError && (
              <P id={`${periodId}-error`} className="text-sm text-destructive">
                {t("workflow.periodError")}
              </P>
            )}
          </Div>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {!prepared && interactive && !companyId ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="page"
            icon={<Building className="h-6 w-6" />}
            title={t("pickCompany")}
          />
        </Div>
      ) : prepared ? (
        <Div
          className={
            read?.isFetching
              ? "flex flex-col gap-4 opacity-60"
              : "flex flex-col gap-4"
          }
        >
          <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
            {visibleView === "overview" && (
              <P className="text-sm font-medium">
                {`${periodTitle} · ${prepared.returnCompanyName}`}
              </P>
            )}
            {visibleView === "overview" && headline && balanceLabel && (
              <Div className="flex flex-col gap-1">
                <H2 className="text-sm font-medium">{balanceLabel}</H2>
                <Span className="text-3xl font-semibold tabular-nums">
                  {money(yearly ? headline.netDue : Math.abs(headline.netDue))}
                </Span>
                <P className="text-sm text-muted-foreground">
                  {t("workflow.draft")}
                </P>
                {omittedTax !== 0 && (
                  <P className="text-sm font-medium">
                    {t("workflow.excludedNotice", {
                      amount: money(omittedTax),
                    })}
                  </P>
                )}
              </Div>
            )}
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                {visibleView !== "overview" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setView("overview")}
                  >
                    {t("workflow.overview")}
                  </Button>
                )}
                {visibleView === "overview" && prepared.documents && (
                  <Button
                    type="button"
                    variant="default"
                    onClick={() => setView("documents")}
                  >
                    {t("workflow.documents")}
                  </Button>
                )}
                {visibleView !== "adviser" && (
                  <Button
                    type="button"
                    variant={
                      visibleView === "documents" || !prepared.documents
                        ? "default"
                        : "outline"
                    }
                    onClick={() => setView("adviser")}
                  >
                    {t("workflow.adviser")}
                  </Button>
                )}
              </Div>
            )}
          </Div>

          {visibleView === "documents" && prepared.documents && (
            <>
              <VatDocuments
                key={`${prepared.returnCompanyId}-${prepared.returnPeriod}`}
                documents={prepared.documents}
                currency={prepared.currency}
              />
              <VatReconciliationWidget
                reconciliation={prepared.reconciliation}
              />
            </>
          )}
          {visibleView === "adviser" && (
            <VatAdviser
              prepared={prepared}
              period={periodTitle}
              lineMeaning={lineMeaning}
              onOpenOriginals={
                prepared.documents && interactive
                  ? () => setView("documents")
                  : undefined
              }
            />
          )}
          {visibleView === "overview" && (
            <>
              <Div className="flex flex-col gap-2">
                <P className="text-sm text-muted-foreground">
                  {[
                    prepared.filingDueDate &&
                      t("workflow.filingDue", {
                        date: formatDocDate(prepared.filingDueDate, locale),
                      }),
                    (!prepared.filingDueDate || yearly) &&
                      t(`dueByFormat.${formatKey}`),
                  ]
                    .filter(Boolean)
                    .join(" ")}
                </P>
                {headline && !prepared.smallBusinessExempt && (
                  <Div className="grid grid-cols-2 gap-3 rounded-lg border bg-card p-3">
                    <Div className="flex min-w-0 flex-col gap-1">
                      <Span className="text-sm">{t("headline.outputVat")}</Span>
                      <Span className="font-semibold tabular-nums">
                        {money(headline.outputVat)}
                      </Span>
                      <Span className="text-xs text-muted-foreground">
                        {t("headline.outputVatHint")}
                      </Span>
                    </Div>
                    <Div className="flex min-w-0 flex-col gap-1">
                      <Span className="text-sm">{t("headline.inputVat")}</Span>
                      <Span className="font-semibold tabular-nums">
                        {money(headline.inputVat)}
                      </Span>
                      <Span className="text-xs text-muted-foreground">
                        {t("headline.inputVatHint")}
                      </Span>
                    </Div>
                  </Div>
                )}
              </Div>
              {prepared.smallBusinessExempt && (
                <ResultBanner
                  variant="info"
                  title={t("smallBusiness.title")}
                  message={t(`smallBusiness.body.${formatKey}`)}
                />
              )}

              {prepared.warnings.map((warning) => {
                const isCompanyConfigWarning =
                  warning.code === "warnings.noTaxId" ||
                  warning.code === "warnings.taxNumberState" ||
                  warning.code === "warnings.noVatId";
                return (
                  <Div
                    key={warning.code}
                    className="flex flex-col gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 @md:flex-row @md:items-center @md:justify-between"
                  >
                    <Div className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
                        aria-hidden
                      />
                      <Div className="flex min-w-0 flex-col gap-1">
                        <P className="text-sm">{formatWarning(warning)}</P>
                        {warning.rows?.map((row) => (
                          <P
                            key={`${row.direction}-${row.rate}`}
                            className="text-sm tabular-nums"
                          >
                            {`${t(`warnings.direction.${row.direction}`)}, ${row.rate === null ? t("warnings.noRate") : formatPercent(row.rate, locale)}: ${t(
                              "warnings.rowAmounts",
                              {
                                net: money(row.taxableAmount),
                                tax: money(row.taxAmount),
                              },
                            )}`}
                          </P>
                        ))}
                      </Div>
                    </Div>
                    {interactive && warning.rows && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="self-start shrink-0 @md:self-center"
                        onClick={openLedgerVat}
                      >
                        {t("actions.openLedgerVat")}
                      </Button>
                    )}
                    {interactive &&
                      warning.code === "warnings.taxWithoutDocument" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="self-start shrink-0 @md:self-center"
                          onClick={openJournal}
                        >
                          {t("actions.openJournal")}
                        </Button>
                      )}
                    {interactive && isCompanyConfigWarning && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="self-start shrink-0 @md:self-center"
                        onClick={() => {
                          void import("@/companies/[companyId]/update/definition").then(
                            ({ default: updateDef }) =>
                              navigation.push(updateDef.PATCH, {
                                urlPathParams: {
                                  companyId: prepared.returnCompanyId,
                                },
                                popNavigationOnSuccess: 1,
                              }),
                          );
                        }}
                      >
                        {t("actions.openCompanySettings")}
                      </Button>
                    )}
                  </Div>
                );
              })}
            </>
          )}
          {visibleView !== "documents" && (
            <Details
              className="rounded-lg border bg-card"
              open={!interactive || responseOnly || undefined}
            >
              <Summary className="cursor-pointer px-4 py-3 text-sm font-medium">
                {t("workflow.detail")}
              </Summary>
              <Div className="flex flex-col gap-3 border-t p-3">
                <Div className="rounded-lg border bg-card">
                  <Div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
                    <Span className="text-sm font-semibold">
                      {t(`formats.${formatKey}`)}
                    </Span>
                    {prepared.eurCsv && prepared.eurFileName && (
                      <DocumentTextExportButton
                        variant="outline"
                        filename={prepared.eurFileName}
                        content={prepared.eurCsv}
                        mimeType="text/csv"
                        downloadLabel={t("actions.downloadEur")}
                        copyLabel={t("actions.copy")}
                        copiedLabel={t("actions.copied")}
                        copyErrorLabel={t("actions.copyError")}
                      />
                    )}
                    <DocumentTextExportButton
                      variant={hasXmlExport ? "outline" : "default"}
                      filename={prepared.exportCsvFileName}
                      content={prepared.exportCsv}
                      mimeType="text/csv"
                      downloadLabel={t("actions.downloadCsv")}
                      copyLabel={t("actions.copy")}
                      copiedLabel={t("actions.copied")}
                      copyErrorLabel={t("actions.copyError")}
                    />
                  </Div>
                  {prepared.worksheetOutOfPeriod && (
                    <P className="p-3 text-sm text-muted-foreground">
                      {t("xmlValidation.worksheetOutOfPeriod")}
                    </P>
                  )}
                  {allZero ? (
                    <EmptyBlock
                      size="compact"
                      title={t("empty")}
                      action={
                        interactive
                          ? {
                              label: t("actions.openLedgerVat"),
                              onClick: openLedgerVat,
                              variant: "outline",
                            }
                          : undefined
                      }
                      secondaryAction={
                        interactive
                          ? {
                              label: t("actions.openJournal"),
                              onClick: openJournal,
                              variant: "outline",
                            }
                          : undefined
                      }
                    />
                  ) : (
                    <Div className="divide-y">
                      {visibleLines.map((line) => (
                        <Div
                          key={`${line.line}-${line.label ?? ""}`}
                          className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 p-3 text-sm"
                        >
                          <Div className="flex min-w-0 flex-col">
                            <Span
                              className={
                                line.isTotal ? "font-semibold" : undefined
                              }
                            >
                              {lineMeaning(line)}
                            </Span>
                            <Span className="text-xs text-muted-foreground">
                              {line.line}
                            </Span>
                            {officialForm && line.key && line.label && (
                              <Span className="text-xs text-muted-foreground">
                                {line.label}
                              </Span>
                            )}
                          </Div>
                          <Div className="flex flex-col items-end gap-1 tabular-nums">
                            <Span
                              className={
                                line.isTotal ? "font-semibold" : undefined
                              }
                            >
                              {money(line.amount)}
                            </Span>
                            {hasBaseColumn && line.base !== undefined && (
                              <Span className="text-end text-xs text-muted-foreground">
                                {t("workflow.taxBase")} {money(line.base)}
                              </Span>
                            )}
                          </Div>
                        </Div>
                      ))}
                    </Div>
                  )}
                </Div>

                {!prepared.documents && (
                  <VatReconciliationWidget
                    reconciliation={prepared.reconciliation}
                  />
                )}

                <Div className="rounded-lg border bg-card">
                  <Div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
                    <Span className="text-sm font-semibold">
                      {formatKey === "SK_DPH" ||
                      formatKey === "DE_USTVA" ||
                      formatKey === "AT_UVA"
                        ? t(`xmlSection.${formatKey}`)
                        : t("xmlValidation.title")}
                    </Span>
                    {hasXmlExport && (
                      <Div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setShowXml((open) => !open)}
                        >
                          {showXml
                            ? t("actions.hideXml")
                            : t("actions.showXml")}
                        </Button>
                        <DocumentTextExportButton
                          filename={prepared.kvFileName}
                          content={prepared.kvXml}
                          mimeType="application/xml"
                          variant={
                            xmlValidated || forPortal ? "default" : "outline"
                          }
                          downloadLabel={t(
                            xmlValidated
                              ? "actions.downloadValidatedXml"
                              : forPortal
                                ? "actions.downloadPortalXml"
                                : "actions.downloadDraftXml",
                          )}
                          copyLabel={t(
                            xmlValidated
                              ? "actions.copyValidatedXml"
                              : forPortal
                                ? "actions.copyPortalXml"
                                : "actions.copyDraftXml",
                          )}
                          copiedLabel={t("actions.copied")}
                          copyErrorLabel={t("actions.copyError")}
                        />
                      </Div>
                    )}
                  </Div>
                  <Div className="space-y-1 p-3 text-sm">
                    {prepared.xmlSchemaVersion && (
                      <P className="text-muted-foreground">
                        {t("xmlValidation.schema")} {prepared.xmlSchemaVersion}
                      </P>
                    )}
                    <P>{t(prepared.xmlValidation)}</P>
                  </Div>
                  {prepared.sections.length > 0 && (
                    <Div className="grid gap-x-6 gap-y-1 px-3 pb-3 @md:grid-cols-2">
                      {prepared.sections.map((section) => (
                        <Div
                          key={section.section}
                          className="flex items-center justify-between gap-3 py-1 text-sm"
                        >
                          <Span
                            className={
                              section.count === 0
                                ? "text-muted-foreground"
                                : undefined
                            }
                          >
                            {t(`sections.${section.section}`)}
                          </Span>
                          <Span className="tabular-nums">{section.count}</Span>
                        </Div>
                      ))}
                    </Div>
                  )}
                  {hasXmlExport && showXml && (
                    <Pre className="max-h-96 overflow-auto border-t p-3 text-xs">
                      {prepared.kvXml}
                    </Pre>
                  )}
                </Div>

                <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3">
                  <P className="text-sm text-muted-foreground">
                    {t("disclaimer")}
                  </P>
                  {interactive && !read?.isFetching && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={openFilings}
                    >
                      {t("actions.openFilings")}
                    </Button>
                  )}
                  {portal && !read?.isFetching && (
                    <ExternalLink
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted"
                    >
                      {t("actions.openPortal", { portal: portal.name })}
                    </ExternalLink>
                  )}
                </Div>
              </Div>
            </Details>
          )}
        </Div>
      ) : response?.success === false ? null : (
        <LoadingBlock message={t("loading")} />
      )}
    </WidgetShell>
  );
}

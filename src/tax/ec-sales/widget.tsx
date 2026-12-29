"use client";

import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { DocumentTextExportButton } from "@/finance/document-text-export";
import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";

import { normalizeIdentifier } from "../compliance/identifiers";
import { recentTaxPeriods, taxPeriodName } from "../filings/shared/period-name";
import vatReturn from "../vat-return/definition";
import type definition from "./definition";
import type { EcDocument } from "./model";

function InvoiceEvidence({
  record,
  canOpen,
}: {
  record: EcDocument;
  canOpen: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const open = (invoiceId: string): void => {
    navigation.push(invoiceDetail.GET, { urlPathParams: { invoiceId } });
  };
  return (
    <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {canOpen ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => open(record.invoiceId)}
        >
          {record.invoiceNumber}
        </Button>
      ) : (
        <Span>{record.invoiceNumber}</Span>
      )}
      {record.date && (
        <Span className="text-xs text-muted-foreground">
          {formatDocDate(record.date, locale)}
        </Span>
      )}
      {record.originalInvoiceId &&
        (canOpen ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => {
              if (record.originalInvoiceId) {
                open(record.originalInvoiceId);
              }
            }}
          >
            {t("originalInvoice")}
          </Button>
        ) : (
          <Span className="text-xs text-muted-foreground">
            {t("originalInvoice")} {record.originalInvoiceId}
          </Span>
        ))}
    </Div>
  );
}

export function EcSalesWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const result = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const canOpenInvoice =
    interactive &&
    permissionsRegistry.validateEndpointAccess(
      invoiceDetail.GET,
      user,
      platform,
    ).allowed;
  const canOpenVatReturn =
    interactive &&
    permissionsRegistry.validateEndpointAccess(vatReturn.GET, user, platform)
      .allowed;
  const companyId = form.watch("companyId");
  const period = form.watch("period");
  // The EC sales list is filed for a month or a quarter, never for a year.
  const [recent] = useState(() =>
    recentTaxPeriods(new Date()).filter((entry) => entry.includes("-")),
  );
  const periods =
    period && !recent.includes(period) ? [period, ...recent] : recent;
  const selectedIssuer = normalizeIdentifier(form.watch("issuerVatId"));
  const report =
    result?.reportCompanyId &&
    (!companyId || result.reportCompanyId === companyId) &&
    (!period || result.reportPeriod === period) &&
    result.filteredIssuerVatId === selectedIssuer
      ? result
      : undefined;
  const companyName =
    result && result.reportCompanyId === companyId
      ? result.companyName
      : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("back")}
            </Button>
          ) : undefined
        }
        actions={
          canOpenVatReturn && report ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                navigation.push(vatReturn.GET, {
                  data: {
                    companyId: report.reportCompanyId,
                    period: report.reportPeriod,
                  },
                });
              }}
            >
              {t("vatReturn")}
            </Button>
          ) : undefined
        }
      />
      {interactive && (
        <Div className="grid gap-3 rounded-lg border bg-card p-3 @xl:grid-cols-3">
          <ReportCompanyPicker
            label={t("company")}
            selectedId={companyId}
            reportId={report?.reportCompanyId}
            reportName={companyName}
            onChange={(id) => {
              form.setValue("companyId", id, { shouldDirty: true });
              form.setValue("issuerVatId", "", { shouldDirty: true });
            }}
          />
          <Div className="flex min-w-0 flex-col gap-1.5">
            <Label
              htmlFor="ec-sales-period"
              className="flex min-h-6 items-center"
            >
              {t("period")}
            </Label>
            <Select
              value={period}
              onValueChange={(next) =>
                form.setValue("period", next, { shouldDirty: true })
              }
            >
              <SelectTrigger
                id="ec-sales-period"
                aria-label={t("period")}
                className="h-10"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periods.map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {taxPeriodName(entry, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <TextFieldWidget
            fieldName="issuerVatId"
            field={field.children.issuerVatId}
          />
        </Div>
      )}
      {!report ? (
        <ReportReadState
          hasCompany={Boolean(companyId)}
          companyPrompt={t("chooseCompany")}
        />
      ) : (
        <>
          <SectionGroup
            title={report.companyName}
            subtitle={t("dateRange", {
              from: formatDocDate(report.from, locale),
              to: formatDocDate(report.through, locale),
            })}
          >
            <Div className="flex flex-wrap items-center justify-between gap-3">
              <Div className="flex flex-col gap-1">
                <P className="text-sm">
                  {t(`availability.${report.availability}`)}
                </P>
                <P className="text-xs text-muted-foreground">{t("coverage")}</P>
                {report.filingIssuerVatId && (
                  <P className="text-xs text-muted-foreground">
                    {t("filingVatId", { vatId: report.filingIssuerVatId })}
                  </P>
                )}
              </Div>
              {interactive &&
                report.canFile &&
                report.availability === "review" &&
                report.filingIssuerVatId && (
                  <Button
                    type="button"
                    onClick={() => {
                      const issuerVatId = report.filingIssuerVatId;
                      if (issuerVatId) {
                        void import("./definition").then(
                          ({ default: endpoints }) =>
                            navigation.push(endpoints.POST, {
                              data: {
                                companyId: report.reportCompanyId,
                                period: report.reportPeriod,
                                issuerVatId,
                              },
                            }),
                        );
                      }
                    }}
                  >
                    {t("filing.title")}
                  </Button>
                )}
            </Div>
          </SectionGroup>
          {report.unresolved.length > 0 && (
            <SectionGroup title={t("unresolved")}>
              <Div className="divide-y">
                {report.unresolved.map((line) => (
                  <Div key={`${line.invoiceId}/${line.issue}`} className="py-2">
                    <P className="text-sm">{t(`issues.${line.issue}`)}</P>
                    {line.recipientVatId && (
                      <P className="text-xs text-muted-foreground">
                        {line.recipientVatId}
                      </P>
                    )}
                    <InvoiceEvidence record={line} canOpen={canOpenInvoice} />
                  </Div>
                ))}
              </Div>
            </SectionGroup>
          )}
          {report.groups.length > 0 ? (
            <SectionGroup title={t("groups")} subtitle={t("vies")}>
              <Div className="divide-y">
                {report.groups.map((group) => (
                  <Div
                    key={`${group.issuerVatId}/${group.recipientVatId}/${group.category}/${group.currency}`}
                    className="flex flex-col gap-1 py-3"
                  >
                    <Div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <Span className="font-semibold">
                        {group.recipientVatId}
                      </Span>
                      <Span className="font-semibold tabular-nums">
                        {formatMoney(group.amount, group.currency, locale)}
                      </Span>
                    </Div>
                    <Div className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <Span>{t(`categories.${group.category}`)}</Span>
                      <Span>
                        {t("filingVatId", { vatId: group.issuerVatId })}
                      </Span>
                    </Div>
                    {group.documents.map((record) => (
                      <InvoiceEvidence
                        key={record.invoiceId}
                        record={record}
                        canOpen={canOpenInvoice}
                      />
                    ))}
                  </Div>
                ))}
              </Div>
            </SectionGroup>
          ) : (
            <EmptyBlock title={t("noGroups")} />
          )}
        </>
      )}
    </WidgetShell>
  );
}

export function EcSalesFilingWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const reviewScope = JSON.stringify([
    companyId,
    form.watch("period"),
    form.watch("issuerVatId"),
    form.watch("workpaperReference"),
  ]);
  const previousScope = useRef(reviewScope);
  useEffect(() => {
    if (previousScope.current !== reviewScope) {
      previousScope.current = reviewScope;
      form.setValue("reviewed", false);
    }
  }, [form, reviewScope]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("filing.title")}
        subtitle={t("filing.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("back")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {result?.xml && result.fileName ? (
        <SectionGroup title={t("filing.ready")} subtitle={result.schemaVersion}>
          <DocumentTextExportButton
            filename={result.fileName}
            content={result.xml}
            mimeType="application/xml"
            downloadLabel={t("filing.download")}
            copyLabel={t("filing.copy")}
            copiedLabel={t("filing.copied")}
            copyErrorLabel={t("filing.copyError")}
          />
        </SectionGroup>
      ) : (
        interactive && (
          <SectionGroup title={t("filing.evidence")}>
            <Div className="flex flex-col gap-4">
              <ReportCompanyPicker
                label={t("company")}
                selectedId={companyId}
                onChange={(id) => {
                  form.setValue("companyId", id, { shouldDirty: true });
                }}
              />
              <TextFieldWidget
                fieldName="period"
                field={field.children.period}
              />
              <TextFieldWidget
                fieldName="issuerVatId"
                field={field.children.issuerVatId}
              />
              <TextFieldWidget
                fieldName="workpaperReference"
                field={field.children.workpaperReference}
              />
              <P className="text-sm text-muted-foreground">
                {t("filing.checklist")}
              </P>
              <BooleanFieldWidget
                fieldName="reviewed"
                field={{ ...field.children.reviewed, description: undefined }}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "filing.prepare" }}
              />
            </Div>
          </SectionGroup>
        )
      )}
    </WidgetShell>
  );
}

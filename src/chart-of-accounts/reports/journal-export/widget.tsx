"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";
import companyDefinition from "@/companies/[companyId]/get/definition";
import { scopedTranslation as archiveTranslation } from "@/finance/document-archive/i18n";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { DocumentTextExportButton } from "@/finance/document-text-export";
import { reportDay, reportPeriodRange } from "@/finance/report-period";
import { ReportRangeControl } from "@/finance/report-period-control";

import { formatAccountingDateInput } from "../../shared/calendar-date";
import { ReportMenu } from "../balance-sheet/report-controls";
import type definition from "./definition";

export function JournalExportWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const locale = useWidgetLocale();
  const { t: archiveT } = archiveTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const workspaceCompany = useWorkspaceCompany()?.active;
  const companyId = form.watch("companyId");
  const workspaceCurrency =
    workspaceCompany?.id === companyId
      ? workspaceCompany?.currency?.trim().toUpperCase()
      : undefined;
  const currency = form.watch("currency")?.trim().toUpperCase();
  const search = form.watch("search") ?? "";
  const [otherCurrency, setOtherCurrency] = useState(false);
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId },
        queryOptions: {
          enabled: showInputs && !!companyId && !workspaceCurrency,
        },
      },
    }),
    [companyId, showInputs, workspaceCurrency],
  );
  const company = useEndpoint(companyDefinition, options, logger, user).read
    ?.data;
  const companyCurrency =
    workspaceCurrency ??
    (company?.id === companyId
      ? company?.currency?.trim().toUpperCase()
      : null);
  const currencies = new Set<string>(CurrenciesArr);
  if (companyCurrency && /^[A-Z]{3}$/.test(companyCurrency)) {
    currencies.add(companyCurrency);
  }
  const currencyValue =
    otherCurrency || (currency && !currencies.has(currency))
      ? "other"
      : (currency ?? "");

  useEffect(() => {
    if (!currency && !otherCurrency && companyCurrency) {
      form.setValue("currency", companyCurrency, { shouldValidate: true });
    }
  }, [companyCurrency, currency, form, otherCurrency]);

  const canPrepare = Boolean(
    companyId && currency && /^[A-Z]{3}$/.test(currency),
  );
  const defaultRange = reportPeriodRange("lastMonth");
  const from =
    formatAccountingDateInput(form.watch("dateFrom")) ??
    reportDay(defaultRange.from);
  const to =
    formatAccountingDateInput(form.watch("dateTo")) ??
    reportDay(defaultRange.to);
  const ready =
    response?.success !== false &&
    !!data?.filename &&
    (!showInputs ||
      (data.companyIdOut === companyId &&
        data.currencyOut === currency &&
        data.fromOut === from &&
        data.toOut === to &&
        (data.searchOut ?? "") === search.trim()));
  const openBillArchive = (): void => {
    void import("@/finance/document-archive/definition").then(
      ({ default: archive }) =>
        navigation.push(archive.GET, {
          data: { companyId: companyId || data?.companyIdOut },
        }),
    );
  };
  const openJournal = (): void => {
    void import("../../journal/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: {
          companyId: companyId || data?.companyIdOut,
          dateFrom: data?.fromOut ?? from,
          dateTo: data?.toOut ?? to,
          periodId: form.getValues("periodId"),
          sourceType: form.getValues("sourceType"),
          status: form.getValues("status"),
          search: data?.searchOut,
        },
      }),
    );
  };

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
              <ChevronLeft className="h-4 w-4" />
              {t("back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive ? (
            <Div className="flex flex-wrap items-center gap-2">
              {ready && data ? (
                <DocumentTextExportButton
                  filename={data.filename}
                  content={data.csv}
                  mimeType="text/csv;charset=utf-8"
                  downloadLabel={t("download")}
                  copyLabel={t("copy")}
                  copiedLabel={t("copied")}
                  copyErrorLabel={t("copyFailed")}
                />
              ) : (
                showInputs &&
                (canPrepare ? (
                  <SubmitButtonWidget<typeof definition.GET>
                    field={{
                      text: "prepare",
                      loadingText: "preparing",
                      size: "sm",
                    }}
                  />
                ) : (
                  <Button type="button" size="sm" disabled>
                    {t("prepare")}
                  </Button>
                ))
              )}
              {companyId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openBillArchive}
                >
                  {archiveT("list.title")}
                </Button>
              )}
              <ReportMenu
                current="journalExport"
                companyId={companyId || data?.companyIdOut}
                from={from}
                through={to}
                currency={
                  currency && currency.length === 3 ? currency : undefined
                }
              />
            </Div>
          ) : undefined
        }
      />
      {showInputs && (
        <Div className="flex flex-wrap items-end gap-3 rounded-md border bg-card p-3">
          {!toolCompanyId && (
            <Div className="flex min-w-44 flex-col gap-1.5">
              <Span className="text-sm font-medium">{t("company")}</Span>
              <DocumentScopePicker
                kind="company"
                required
                value={companyId}
                appliedLabel={
                  company?.id === companyId
                    ? company?.name
                    : data?.companyIdOut === companyId
                      ? data?.companyName
                      : undefined
                }
                onSelect={(id) => {
                  if (id === companyId) {
                    return;
                  }
                  setOtherCurrency(false);
                  form.setValue("companyId", id, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                  form.setValue("currency", "", { shouldDirty: true });
                  form.setValue("periodId", undefined, { shouldDirty: true });
                }}
              />
            </Div>
          )}
          <Div className="flex min-w-36 flex-col gap-1.5">
            <Span className="text-sm font-medium">{t("currency")}</Span>
            <Select
              value={currencyValue}
              onValueChange={(value) => {
                setOtherCurrency(value === "other");
                form.setValue("currency", value === "other" ? "" : value, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            >
              <SelectTrigger aria-label={t("currency")}>
                <SelectValue placeholder={t("currency")} />
              </SelectTrigger>
              <SelectContent>
                {[...currencies].map((code) => (
                  <SelectItem key={code} value={code}>
                    {code}
                  </SelectItem>
                ))}
                <SelectItem value="other">{t("otherCurrency")}</SelectItem>
              </SelectContent>
            </Select>
            {currencyValue === "other" && (
              <Input
                aria-label={t("currencyHint")}
                aria-invalid={Boolean(form.formState.errors.currency)}
                autoCapitalize="characters"
                maxLength={3}
                placeholder="EUR"
                value={currency ?? ""}
                onChangeText={(value) =>
                  form.setValue("currency", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
            )}
          </Div>
          <Div className="flex min-w-0 flex-col gap-1.5">
            <Span className="text-sm font-medium">{t("search")}</Span>
            <Input
              aria-label={t("search")}
              maxLength={120}
              value={search}
              onChangeText={(value) =>
                form.setValue("search", value, { shouldDirty: true })
              }
            />
          </Div>
          <ReportRangeControl
            from={from}
            to={to}
            fromLabel={t("from")}
            toLabel={t("to")}
            defaultPreset="lastMonth"
            onChange={({ from: start, to: end }) => {
              form.setValue("dateFrom", start, { shouldDirty: true });
              form.setValue("dateTo", end, { shouldDirty: true });
              if (canPrepare) {
                onSubmit?.();
              }
            }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {ready && data ? (
        <>
          <SectionGroup title={t("ready")}>
            <DetailGrid columns={3}>
              <DetailField label={t("company")} value={data.companyName} />
              <DetailField label={t("currency")} value={data.currencyOut} />
              <DetailField label={t("rowCount")} value={data.rowCount ?? 0} />
              <DetailField label={t("debitCount")} value={data.debitCount} />
              <DetailField label={t("creditCount")} value={data.creditCount} />
              {data.fromOut && (
                <DetailField
                  label={t("from")}
                  value={formatDocDate(data.fromOut, locale)}
                />
              )}
              {data.toOut && (
                <DetailField
                  label={t("to")}
                  value={formatDocDate(data.toOut, locale)}
                />
              )}
              <DetailField
                className="@sm:col-span-2 @lg:col-span-3"
                label={t("filename")}
                value={data.filename}
              />
            </DetailGrid>
          </SectionGroup>
          {(data.rowCount ?? 0) === 0 && (
            <EmptyBlock
              size="compact"
              className="rounded-md border border-dashed"
              title={t("emptyTitle")}
              message={t("emptyMessage")}
              action={
                showInputs
                  ? {
                      label: t("openJournal"),
                      onClick: openJournal,
                      variant: "outline",
                    }
                  : undefined
              }
            />
          )}
        </>
      ) : (
        showInputs &&
        response?.success !== false && (
          <EmptyBlock
            size="compact"
            className="rounded-md border border-dashed"
            title={companyId ? t("readyToPrepare") : t("selectCompany")}
            message={companyId ? t("readyToPrepareHint") : undefined}
          />
        )
      )}
    </WidgetShell>
  );
}

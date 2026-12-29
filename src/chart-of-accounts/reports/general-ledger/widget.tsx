"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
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
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { ReportRangeControl } from "@/finance/report-period-control";

import { JournalSourceType } from "../../enum";
import { scopedTranslation as coaTranslation } from "../../i18n";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import { ReportCompanyPicker } from "../balance-sheet/report-controls";
import { reportAmountClass } from "../report-amount-class";
import { journalSourceTypeKey, openJournalSource } from "../source-link";
import { buildGeneralLedgerCsv } from "./csv";
import type definition from "./definition";
import type { GeneralLedgerResponseOutput } from "./definition";

type LedgerAccount = GeneralLedgerResponseOutput["accounts"][number];
type LedgerLine = LedgerAccount["lines"][number];

interface GeneralLedgerWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function GeneralLedgerWidget({
  field: { children },
}: GeneralLedgerWidgetProps): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const { t: coaT } = coaTranslation.scopedT(locale);

  const companyId = form.watch("companyId");
  const hasCompany = Boolean(companyId || data?.reportCompanyId);
  const page = form.watch("page") ?? 1;
  const pageSize = form.watch("pageSize") ?? 20;
  const totalAccounts = data?.totalAccounts ?? 0;
  const firstShown = totalAccounts === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastShown = Math.min(page * pageSize, totalAccounts);

  const money = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);
  const sourceLabel = (sourceType: string): string => {
    const key = journalSourceTypeKey(sourceType);
    const known = Object.values(JournalSourceType).find((v) => v === key);
    return known ? coaT(known) : sourceType;
  };

  const changePage = (next: number): void => {
    form.setValue("page", next, { shouldDirty: true });
    onSubmit?.();
  };

  const openEntry = (entryId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../../journal/[entryId]/get/definition");
      navigation.push(def.default.GET, { urlPathParams: { entryId } });
    })();
  };

  const csvExport =
    data?.accounts?.length && data.fromResponse && data.toResponse
      ? buildGeneralLedgerCsv({
          companyName: data.reportCompanyName,
          fromDate: data.fromResponse,
          toDate: data.toResponse,
          currency: data.reportCurrency ?? "",
          page: totalAccounts > pageSize ? page : undefined,
          headers: {
            company: t("company.label"),
            currency: t("currency.label"),
            code: t("columns.code"),
            account: t("columns.account"),
            date: t("columns.date"),
            entry: t("columns.entry"),
            source: t("columns.source"),
            partner: t("columns.partner"),
            description: t("columns.description"),
            debit: t("columns.debit"),
            credit: t("columns.credit"),
            balance: t("columns.balance"),
          },
          openingLabel: t("widget.openingRow"),
          closingLabel: t("widget.closingRow"),
          sourceLabel,
          accounts: data.accounts,
        })
      : null;

  const renderLine = (line: LedgerLine): JSX.Element => {
    const link = line.sourceLink;
    return (
      <TableRow key={line.lineId}>
        <TableCell className="whitespace-nowrap">
          {formatDocDate(line.date, locale)}
        </TableCell>
        <TableCell className="whitespace-nowrap">
          {interactive ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0"
              aria-label={t("widget.openEntry", { entry: line.entryNumber })}
              onClick={() => openEntry(line.entryId)}
            >
              {line.entryNumber}
            </Button>
          ) : (
            line.entryNumber
          )}
        </TableCell>
        <TableCell>
          {interactive && link ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0 text-left whitespace-normal"
              aria-label={t("widget.openSource")}
              onClick={() => openJournalSource(navigation, link)}
            >
              {sourceLabel(line.sourceType)}
            </Button>
          ) : (
            sourceLabel(line.sourceType)
          )}
        </TableCell>
        <TableCell>{line.partner ?? ""}</TableCell>
        <TableCell className="min-w-40">{line.description ?? ""}</TableCell>
        <TableCell className="text-right tabular-nums whitespace-nowrap">
          {line.debit ? money(line.debit) : ""}
        </TableCell>
        <TableCell className="text-right tabular-nums whitespace-nowrap">
          {line.credit ? money(line.credit) : ""}
        </TableCell>
        <TableCell
          className={`text-right tabular-nums whitespace-nowrap ${reportAmountClass(line.runningBalance)}`}
        >
          {money(line.runningBalance)}
        </TableCell>
      </TableRow>
    );
  };

  const renderAccount = (account: LedgerAccount): JSX.Element => (
    <SectionGroup
      key={account.accountId}
      title={`${account.code} ${account.name}`}
      subtitle={`${t("widget.openingRow")}: ${money(account.openingBalance)} · ${t("widget.closingRow")}: ${money(account.closingBalance)}`}
    >
      <Div className="rounded-md border">
        <Table scrollLabel={`${account.code} ${account.name}`}>
          <TableHeader>
            <TableRow>
              <TableHead>{t("columns.date")}</TableHead>
              <TableHead>{t("columns.entry")}</TableHead>
              <TableHead>{t("columns.source")}</TableHead>
              <TableHead>{t("columns.partner")}</TableHead>
              <TableHead>{t("columns.description")}</TableHead>
              <TableHead className="text-right">{t("columns.debit")}</TableHead>
              <TableHead className="text-right">
                {t("columns.credit")}
              </TableHead>
              <TableHead className="text-right">
                {t("columns.balance")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="bg-muted/30">
              <TableCell colSpan={7} className="font-medium">
                {t("widget.openingRow")}
              </TableCell>
              <TableCell className="text-right tabular-nums font-medium">
                {money(account.openingBalance)}
              </TableCell>
            </TableRow>
            {account.lines.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground">
                  {t("widget.noLines")}
                </TableCell>
              </TableRow>
            ) : (
              account.lines.map(renderLine)
            )}
            <TableRow className="bg-muted/30">
              <TableCell colSpan={5} className="font-medium">
                {t("widget.closingRow")}
              </TableCell>
              <TableCell className="text-right tabular-nums font-medium">
                {money(account.debitTotal)}
              </TableCell>
              <TableCell className="text-right tabular-nums font-medium">
                {money(account.creditTotal)}
              </TableCell>
              <TableCell className="text-right tabular-nums font-semibold">
                {money(account.closingBalance)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Div>
    </SectionGroup>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          data?.reportCompanyName
            ? `${t("title")} · ${data.reportCompanyName}`
            : t("title")
        }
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
              {t("widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && csvExport ? (
            <Div className="flex flex-wrap items-center gap-2">
              {totalAccounts > pageSize && (
                <Span className="text-sm text-muted-foreground">
                  {t("widget.pageInfo", {
                    from: firstShown,
                    to: lastShown,
                    total: totalAccounts,
                  })}
                </Span>
              )}
              <DocumentTextExportButton
                variant="outline"
                filename={csvExport.filename}
                content={csvExport.content}
                mimeType="text/csv;charset=utf-8"
                downloadLabel={t("widget.downloadCsv")}
                copyLabel={t("widget.copyCsv")}
                copiedLabel={t("widget.copiedCsv")}
                copyErrorLabel={t("widget.copyFailed")}
              />
            </Div>
          ) : undefined
        }
      />
      {showInputs && (
        <ReportControls collapsible={false}>
          <ReportCompanyPicker
            selectedId={companyId}
            reportId={data?.reportCompanyId}
            reportName={data?.reportCompanyName}
            onChange={(id) => {
              form.setValue("companyId", id, { shouldDirty: true });
              form.setValue("page", 1, { shouldDirty: true });
            }}
          />
          <ReportRangeControl
            from={formatAccountingDateInput(form.watch("dateFrom"))}
            to={formatAccountingDateInput(form.watch("dateTo"))}
            fromLabel={t("dateFrom.label")}
            toLabel={t("dateTo.label")}
            defaultPreset="yearToDate"
            onChange={({ from, to }) => {
              form.setValue("dateFrom", from, { shouldDirty: true });
              form.setValue("dateTo", to, { shouldDirty: true });
              form.setValue("page", 1, { shouldDirty: true });
              onSubmit?.();
            }}
          />
          <Div className="w-32">
            <TextFieldWidget
              fieldName="accountCodeFrom"
              field={{ ...children.accountCodeFrom, description: undefined }}
            />
          </Div>
          <Div className="w-32">
            <TextFieldWidget
              fieldName="accountCodeTo"
              field={{ ...children.accountCodeTo, description: undefined }}
            />
          </Div>
          <Div className="w-44">
            <SelectFieldWidget
              fieldName="accountType"
              field={{ ...children.accountType, description: undefined }}
            />
          </Div>
          <Div className="w-28">
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={{ ...children.currency, description: undefined }}
            />
          </Div>
        </ReportControls>
      )}
      {hasCompany && <FormAlertWidget field={{}} />}

      {response?.success !== false &&
        (!hasCompany ? (
          <EmptyBlock title={t("widget.selectCompany")} />
        ) : data?.accounts === undefined ? (
          <LoadingBlock message={t("widget.loading")} />
        ) : data.accounts.length === 0 ? (
          <EmptyBlock title={t("widget.empty")} />
        ) : (
          <Div className="flex flex-col gap-4">
            {data.accounts.map(renderAccount)}
            <Div className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
              <Span className="font-medium">{t("widget.periodTotal")}</Span>
              <Span className="tabular-nums">
                {t("totals.debits")}: {money(data.totalDebits ?? 0)}
              </Span>
              <Span className="tabular-nums">
                {t("totals.credits")}: {money(data.totalCredits ?? 0)}
              </Span>
              {data.isPartialLedger ? (
                <Span className="text-muted-foreground">
                  {coaT("reports.partialLedgerTotals")}
                </Span>
              ) : (
                <Span
                  className={
                    data.isBalanced
                      ? "text-muted-foreground"
                      : "text-destructive"
                  }
                >
                  {data.isBalanced
                    ? t("widget.balanced")
                    : t("widget.unbalanced", {
                        amount: money(
                          (data.totalDebits ?? 0) - (data.totalCredits ?? 0),
                        ),
                      })}
                </Span>
              )}
            </Div>
          </Div>
        ))}

      {showInputs && totalAccounts > pageSize && (
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Span className="text-sm text-muted-foreground">
            {t("widget.pageInfo", {
              from: firstShown,
              to: lastShown,
              total: totalAccounts,
            })}
          </Span>
          <Div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page <= 1}
              aria-label={t("widget.previous")}
              onClick={() => changePage(page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={lastShown >= totalAccounts}
              aria-label={t("widget.next")}
              onClick={() => changePage(page + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}

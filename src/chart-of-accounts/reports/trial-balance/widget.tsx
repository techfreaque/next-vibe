"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useReportTemplate } from "next-vibe/unified-ui/templates/report";
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { scopedTranslation as reportTranslation } from "next-vibe/unified-ui/templates/report/i18n";
import { type ReportScope } from "next-vibe/unified-ui/templates/report/model";
import { ReportStatement } from "next-vibe/unified-ui/templates/report/statement";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useMemo } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { ReportAsOfControl } from "@/finance/report-period-control";

import { AccountType } from "../../enum";
import journalEntry from "../../journal/[entryId]/get/definition";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import { formatJournalUnits } from "../../shared/journal-validation";
import {
  ReportCompanyPicker,
  ReportMenu,
  ReportReadState,
} from "../balance-sheet/report-controls";
import postingReview from "../posting-review/definition";
import { reportAmountClass } from "../report-amount-class";
import { buildTrialBalanceCsv } from "../report-csv";
import type definition from "./definition";
import type { TrialBalanceResponseOutput } from "./definition";

interface TrialBalanceWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type AccountRow = NonNullable<TrialBalanceResponseOutput["accounts"]>[number];

function AccountLine({
  formatAmount,
  account,
  onDrill,
}: {
  formatAmount: (value: number) => string;
  account: AccountRow;
  onDrill: (accountId: string) => () => void;
}): JSX.Element {
  return (
    <Div className="grid grid-cols-[2.75rem_minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] @lg:grid-cols-[6rem_minmax(0,1fr)_repeat(3,8rem)] gap-2 px-3 py-1.5 border-b last:border-b-0 text-sm hover:bg-muted/20">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onDrill(account.accountId)}
        className="text-left hover:underline cursor-pointer font-mono text-sm text-muted-foreground shrink-0 h-auto p-0"
      >
        {account.code ?? account.accountId}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onDrill(account.accountId)}
        className="h-auto min-w-0 justify-start p-0 text-left font-normal whitespace-normal break-words hover:underline cursor-pointer"
      >
        {account.name}
      </Button>
      <Span
        className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass(account.debitTotal)}`}
      >
        {formatAmount(account.debitTotal)}
      </Span>
      <Span
        className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass(account.creditTotal)}`}
      >
        {formatAmount(account.creditTotal)}
      </Span>
      <Span
        className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass(account.balance)}`}
      >
        {formatAmount(account.balance)}
      </Span>
    </Div>
  );
}

export function TrialBalanceWidget(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  { field: { children } }: TrialBalanceWidgetProps,
): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const response = useWidgetResponse();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showInputs = interactive && !responseOnly;
  const companyId = form.watch("companyId");
  const periodId = form.watch("periodId") || undefined;
  const hasCompany = Boolean(companyId || data?.reportCompanyId);
  const reportTemplate = useReportTemplate();
  const reportRead = useWidgetEndpointMutations()?.read;
  const { t: reportT } = reportTranslation.scopedT(locale);
  const requestedCurrency = form.watch("currency")?.trim().toUpperCase();
  const asOf = formatAccountingDateInput(form.watch("asOfDate"));
  const ready =
    response?.success !== false &&
    (!showInputs ||
      ((!companyId || data?.reportCompanyId === companyId) &&
        (data?.reportPeriodId ?? null) === (periodId ?? null) &&
        (!asOf || asOf === formatAccountingDateInput(data?.asOfDateResponse)) &&
        (!requestedCurrency || data?.reportCurrency === requestedCurrency)));
  const through = formatAccountingDateInput(data?.asOfDateResponse);
  const statementMode = reportTemplate && showInputs;
  const scope: ReportScope | undefined =
    statementMode &&
    ready &&
    !reportRead?.isFetching &&
    !reportRead?.isLoadingFresh &&
    through &&
    data?.reportCompanyId &&
    data.reportCompanyName &&
    data.reportCurrency
      ? {
          kind: "trial-balance",
          companyId: data.reportCompanyId,
          companyName: data.reportCompanyName,
          currency: data.reportCurrency,
          originalCurrency: requestedCurrency || undefined,

          through,
          periodId,
        }
      : undefined;
  const formatAmount = (value: number): string =>
    formatMoney(value, data?.reportCurrency, locale);

  const handleAccountDrill = (accountId: string): (() => void) => {
    return (): void => {
      void (async (): Promise<void> => {
        const def =
          await import("@/chart-of-accounts/ledger/[accountId]/definition");
        const endDay =
          formatAccountingDateInput(data?.asOfDateResponse) ?? asOf;
        const startDay = endDay ? `${endDay.slice(0, 4)}-01-01` : undefined;
        navigation.push(def.default.GET, {
          urlPathParams: { accountId },
          data:
            startDay && endDay
              ? {
                  dateFrom: new Date(`${startDay}T00:00:00.000Z`),
                  dateTo: new Date(`${endDay}T00:00:00.000Z`),
                }
              : undefined,
        });
      })();
    };
  };

  const handleOpenJournal = (): void => {
    void import("../../journal/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: companyId || data?.reportCompanyId },
      }),
    );
  };

  const integrityCount = data?.journalFindingCount ?? 0;
  const integrityFindings = data?.journalFindings ?? [];
  const reportReady =
    ready && !reportRead?.isFetching && !reportRead?.isLoadingFresh;
  const totalsUnavailable = reportReady && data && !data.reportCurrency;
  const canOpenJournal =
    interactive &&
    permissionsRegistry.validateEndpointAccess(journalEntry.GET, user, platform)
      .allowed;
  const reviewAction =
    showInputs &&
    (integrityCount > 0 || data?.isBalanced === false) &&
    permissionsRegistry.validateEndpointAccess(
      postingReview.GET,
      user,
      platform,
    ).allowed ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() =>
          navigation.push(postingReview.GET, {
            data: { companyId: data?.reportCompanyId || companyId },
          })
        }
      >
        {t("reports.nav.postingReview")}
      </Button>
    ) : undefined;
  const intlLocale = toIntlLocale(locale);
  const countFormatter = new Intl.NumberFormat(intlLocale);
  const amountFormatter = new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });

  const csvExport = useMemo(() => {
    if (!ready || !data?.accounts || data.accounts.length === 0) {
      return null;
    }
    const reportDay =
      formatAccountingDateInput(data.asOfDateResponse) ?? "report";
    return buildTrialBalanceCsv({
      companyName: data.reportCompanyName,
      asOfDate: reportDay,
      currency: data.reportCurrency ?? "",
      headers: {
        company: t("trialBalance.companyId.label"),
        asOf: t("trialBalance.asOfDate.label"),
        currency: t("reports.currency"),
        code: t("trialBalance.response.code"),
        account: t("trialBalance.response.name"),
        debits: t("trialBalance.response.debitTotal"),
        credits: t("trialBalance.response.creditTotal"),
        balance: t("trialBalance.response.balance"),
        total: t("trialBalance.widget.total"),
      },
      accounts: data.accounts,
      totalDebits: data.totalDebits ?? 0,
      totalCredits: data.totalCredits ?? 0,
    });
  }, [data, ready, t]);

  const reportActions = interactive ? (
    <>
      {csvExport && (
        <DocumentTextExportButton
          variant="outline"
          filename={csvExport.filename}
          content={csvExport.content}
          mimeType="text/csv;charset=utf-8"
          downloadLabel={t("reports.widget.downloadCsv")}
          copyLabel={t("reports.widget.copyCsv")}
          copiedLabel={t("reports.widget.copiedCsv")}
          copyErrorLabel={t("reports.widget.copyFailed")}
        />
      )}
      <ReportMenu
        current="trialBalance"
        companyId={companyId || data?.reportCompanyId}
        through={through}
        currency={requestedCurrency || undefined}
      />
    </>
  ) : undefined;
  const compactToolbar = statementMode && hasCompany;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          scope
            ? reportT("trialBalanceQuestion", { company: scope.companyName })
            : t("trialBalance.title")
        }
        subtitle={t("trialBalance.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("journalList.widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          reportActions && (
            <Div
              className={
                compactToolbar
                  ? "hidden flex-wrap items-center gap-2 sm:flex"
                  : "flex flex-wrap items-center gap-2"
              }
            >
              {reportActions}
            </Div>
          )
        }
      />
      {showInputs && (
        <ReportControls
          collapsible={compactToolbar}
          actions={compactToolbar ? reportActions : undefined}
        >
          <ReportCompanyPicker
            selectedId={companyId}
            reportId={data?.reportCompanyId}
            reportName={data?.reportCompanyName}
            onChange={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
          <Div className="w-40">
            <CurrencySelectFieldWidget
              emptyIsCompanyCurrency
              fieldName="currency"
              field={{
                ...children.currency,
                description: undefined,
                placeholder: "reports.widget.autoCurrency",
              }}
            />
          </Div>
          <ReportAsOfControl
            label={t("trialBalance.asOfDate.label")}
            day={asOf ?? formatAccountingDateInput(data?.asOfDateResponse)}
            onChange={(date) =>
              form.setValue("asOfDate", date, { shouldDirty: true })
            }
          />
        </ReportControls>
      )}
      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}
      {reportReady && integrityFindings.length > 0 && (
        <SectionGroup
          title={t("trialBalance.integrity.title")}
          subtitle={t("trialBalance.integrity.shown", {
            shown: countFormatter.format(integrityFindings.length),
            total: countFormatter.format(integrityCount),
            journals: countFormatter.format(data?.affectedJournalCount ?? 0),
          })}
          className="border-destructive/40"
        >
          <Div className="divide-y">
            {integrityFindings.map((finding) => {
              const {
                entryId,
                entryNumber,
                date,
                currency,
                difference,
                invalidLineCount,
              } = finding;
              const units =
                difference === null
                  ? null
                  : BigInt(difference.replace(".", ""));
              const isNegative = units !== null && units < BigInt(0);
              return (
                <Div
                  key={`${entryId}:${currency}`}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm"
                >
                  <Div className="flex flex-wrap items-center gap-x-3">
                    {canOpenJournal ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="link"
                        className="h-auto p-0"
                        onClick={() =>
                          navigation.push(journalEntry.GET, {
                            urlPathParams: { entryId },
                          })
                        }
                      >
                        {entryNumber || entryId}
                      </Button>
                    ) : (
                      <Span className="font-medium">
                        {entryNumber || entryId}
                      </Span>
                    )}
                    <Span className="text-muted-foreground">
                      {formatDocDate(date, locale)}
                    </Span>
                  </Div>
                  <Span className="font-medium tabular-nums text-destructive">
                    {units === null
                      ? `${t("trialBalance.integrity.invalidLines")} ${countFormatter.format(invalidLineCount)} · ${currency}`
                      : `${t("trialBalance.integrity.difference")} ${isNegative ? "-" : "+"}${formatJournalUnits(isNegative ? -units : units, amountFormatter)} ${currency}`}
                  </Span>
                </Div>
              );
            })}
          </Div>
        </SectionGroup>
      )}
      {!statementMode && ready && data?.reportCurrency && (
        <Span className="text-sm font-medium">
          {t("reports.currency")} {data.reportCurrency}
        </Span>
      )}
      {totalsUnavailable ? (
        <Div className="flex flex-wrap items-center gap-2">
          <Span className="text-sm">{t("reports.mixedCurrency")}</Span>
          {reviewAction}
        </Div>
      ) : scope && data?.accounts !== undefined ? (
        <ReportStatement
          scope={scope}
          answer={
            data.isBalanced && integrityCount > 0
              ? t("trialBalance.integrity.totalsMatchWithFindings")
              : reportT(data.isBalanced ? "trialMatches" : "trialMismatch")
          }
          highlight={
            data.accounts.length === 0 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleOpenJournal}
              >
                {t("journalList.title")}
              </Button>
            ) : (
              reviewAction
            )
          }
          sections={[
            {
              title: t("trialBalance.response.name"),
              empty: t("trialBalance.widget.noActivity"),
              lines: data.accounts.map((account) => ({
                id: account.accountId,
                code: account.code,
                name: account.name,
                balance: account.balance,
                debit: account.debitTotal,
                credit: account.creditTotal,
                creditNormal:
                  account.type !== AccountType.ASSET &&
                  account.type !== AccountType.EXPENSE,
                explanation: isValidEnumValue(AccountType, account.type)
                  ? t(account.type)
                  : undefined,
              })),
              totals: [
                {
                  label: t("trialBalance.response.debitTotal"),
                  amount: data.totalDebits ?? 0,
                },
                {
                  label: t("trialBalance.response.creditTotal"),
                  amount: data.totalCredits ?? 0,
                },
              ],
            },
          ]}
        />
      ) : !statementMode && ready && data?.accounts !== undefined ? (
        <Div className="flex flex-col gap-3">
          {data.asOfDateResponse && (
            <Div className="flex items-center justify-between">
              <Span className="text-sm text-muted-foreground">
                {t("trialBalance.widget.asOf")}{" "}
                {formatDocDate(data.asOfDateResponse, locale)}
              </Span>
              {data.isBalanced !== undefined && (
                <Div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      data.isBalanced && integrityCount === 0
                        ? "default"
                        : "destructive"
                    }
                    className="text-xs"
                  >
                    {integrityCount > 0
                      ? t("trialBalance.integrity.attention")
                      : t(
                          data.isBalanced
                            ? "trialBalance.widget.balanced"
                            : "trialBalance.widget.unbalanced",
                        )}
                  </Badge>
                  {reviewAction}
                </Div>
              )}
            </Div>
          )}

          {data.accounts.length > 0 ? (
            <Div className="rounded-md border overflow-hidden">
              <Div className="grid grid-cols-[2.75rem_minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] @lg:grid-cols-[6rem_minmax(0,1fr)_repeat(3,8rem)] gap-2 px-3 py-2 bg-muted/50 border-b text-xs font-medium text-muted-foreground">
                <Span>{t("trialBalance.response.code")}</Span>
                <Span>{t("trialBalance.response.name")}</Span>
                <Span className="text-right">
                  {t("trialBalance.response.debitTotal")}
                </Span>
                <Span className="text-right">
                  {t("trialBalance.response.creditTotal")}
                </Span>
                <Span className="text-right">
                  {t("trialBalance.response.balance")}
                </Span>
              </Div>
              {data.accounts.map((account) => (
                <AccountLine
                  formatAmount={formatAmount}
                  key={account.code}
                  account={account}
                  onDrill={handleAccountDrill}
                />
              ))}
              <Div className="grid grid-cols-[2.75rem_minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] @lg:grid-cols-[6rem_minmax(0,1fr)_repeat(3,8rem)] gap-2 px-3 py-2 bg-muted/50 border-t text-sm font-semibold">
                <Span className="col-span-2">
                  {t("trialBalance.widget.total")}
                </Span>
                <Span
                  className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass(data.totalDebits ?? 0)}`}
                >
                  {formatAmount(data.totalDebits ?? 0)}
                </Span>
                <Span
                  className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass(data.totalCredits ?? 0)}`}
                >
                  {formatAmount(data.totalCredits ?? 0)}
                </Span>
                <Span
                  className={`break-words text-right text-xs @lg:text-sm ${reportAmountClass((data.totalDebits ?? 0) - (data.totalCredits ?? 0))}`}
                >
                  {formatAmount(
                    (data.totalDebits ?? 0) - (data.totalCredits ?? 0),
                  )}
                </Span>
              </Div>
            </Div>
          ) : (
            <EmptyBlock
              size="compact"
              className="rounded-md border border-dashed"
              title={t("trialBalance.widget.noActivity")}
              action={
                showInputs
                  ? {
                      label: t("journalList.title"),
                      onClick: handleOpenJournal,
                      variant: "outline",
                    }
                  : undefined
              }
            />
          )}
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("trialBalance.widget.selectCompany")}
        />
      )}
    </WidgetShell>
  );
}

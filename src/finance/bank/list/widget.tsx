"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { useSenseView } from "next-vibe/dataflow/views/saved/use-sense-view";
import { senseTableCsv } from "next-vibe/dataflow/views/table/csv";
import { toolAliasFromPathname } from "next-vibe/help-tool/shell/initial-state";
import {
  filterUserPermissionRoles,
  UserRole,
} from "next-vibe/identity/roles/enum";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Label } from "next-vibe/ui/components/label";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { downloadFile } from "next-vibe/ui/lib/download";
import { getCurrentPathname } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as frameworkTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { ControlPanelActionsMenu } from "next-vibe/unified-ui/templates/control-panel";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { ControlPanelSearch } from "next-vibe/unified-ui/templates/control-panel/search";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { refreshBankLines } from "@/finance/document-cache";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";

import bankConnectionsDefinition from "../../bank-connections/definition";
import { scopedTranslation as privacyTranslation } from "../../bank-connections/privacy/i18n";
import { scopedTranslation as openingTranslation } from "../../opening-balance/i18n";
import autoMatchDefinition from "../auto-match/definition";
import { scopedTranslation } from "../i18n";
import { BankAccountPicker } from "../shared/account-picker";
import { BankPageHeader } from "../shared/page-header";
import { SuggestionNotes } from "../shared/suggestion-notes";
import {
  formatStatementMoney,
  formatStatementPeriod,
} from "../statement/display";
import definition from "./definition";
import { BANK_LIST_ALIAS } from "./layout";

type BankLine = (typeof definition.GET.types.ResponseOutput)["lines"][number];
type Suggestion = NonNullable<BankLine["suggestion"]>;

export function BankListWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push, replace } = useWidgetNavigation();
  const companyId = form.watch("companyId");
  const requestedAccountId = form.watch("accountId");
  const bookedFrom = form.watch("bookedFrom");
  const bookedThrough = form.watch("bookedThrough");
  const companyWide =
    !requestedAccountId &&
    Boolean(
      bookedFrom ||
      bookedThrough ||
      (data?.bookingRange && !data.selectedAccountId),
    );
  const accountId = requestedAccountId ?? data?.selectedAccountId ?? undefined;
  const activeStatus = form.watch("status") ?? "open";
  const { t: panelT } = panelTranslation.scopedT(locale);
  const { t: openingT } = openingTranslation.scopedT(locale);
  const { t: privacyT } = privacyTranslation.scopedT(locale);
  const preference = useSenseView(`bank-statement-lines/${accountId ?? ""}`, {
    companyId: data?.selectedCompanyId ?? undefined,
  });
  const search = form.watch("search") ?? "";
  const statusLabels = {
    open: t("ui.unmatched"),
    matched: t("ui.matched"),
    all: t("ui.allLines"),
  };
  const { t: frameworkT } = frameworkTranslation.scopedT(locale);
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const mutation = useApiMutation(autoMatchDefinition.POST, logger, user, {
    onSuccess: () => refreshBankLines(logger),
  });
  const [pending, setPending] = useState<{
    companyId: string;
    accountId: string;
    suggestions: Suggestion[];
  }>();
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [outcome, setOutcome] = useState<{
    title: string;
    warning: boolean;
    undo?: { companyId: string; accountId: string; matches: Suggestion[] };
  }>();

  const platformAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  // Bank feeds are offered only to users the connect endpoint lets in; the
  // rest see how to get transactions in by statement import.
  const connectRoles: readonly string[] = filterUserPermissionRoles(
    bankConnectionsDefinition.GET.allowedRoles,
  );
  const canConnectBank =
    !user.isPublic &&
    filterUserPermissionRoles(user.roles).some((role) =>
      connectRoles.includes(role),
    );

  const submitPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
    onSubmit?.();
  };
  const clearSearch = (): void => {
    form.setValue("search", undefined, { shouldDirty: true });
    submitPage(1);
  };
  const submitStatus = (status: "open" | "matched" | "all"): void => {
    form.setValue("status", status, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
    onSubmit?.();
  };
  const restoreFilters = (): void => {
    const saved = preference.saved?.filters;
    const status = saved?.status;
    const statementId = saved?.statementId;
    form.setValue(
      "statementId",
      typeof statementId === "string" &&
        (statementId === "all" ||
          data?.statementPeriods?.some((period) => period.id === statementId))
        ? statementId
        : undefined,
      { shouldDirty: true },
    );
    form.setValue("search", undefined, { shouldDirty: true });
    submitStatus(status === "matched" || status === "all" ? status : "open");
  };
  const openOpeningBalance = (): void => {
    void import("../../opening-balance/definition").then(
      ({ default: opening }) =>
        push(opening.GET, {
          data: { companyId: data?.selectedCompanyId ?? companyId },
        }),
    );
  };
  const openImport = (): void => {
    void (async (): Promise<void> => {
      const { default: create } = await import("../import/definition");
      push(create.POST, { data: { companyId, accountId } });
    })();
  };
  const openAutoMatch = (): void => {
    void import("../auto-match/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? companyId,
          accountId,
          dryRun: true,
        },
      }),
    );
  };
  const openPrivateReview = (): void => {
    void import("../../bank-connections/privacy/definition").then(
      ({ default: routes }) =>
        push(routes.GET, {
          data: { companyIdFilter: data?.selectedCompanyId ?? undefined },
        }),
    );
  };
  const openConnections = (): void => {
    void import("../../bank-connections/definition").then(
      ({ default: routes }) =>
        push(routes.GET, {
          data: companyId ? { companyId } : undefined,
        }),
    );
  };
  const openAccounting = (): void => {
    void import("@/chart-of-accounts/dashboard/definition").then(
      ({ default: accounting }) =>
        push(accounting.GET, { data: { companyId } }),
    );
  };
  const openSettings = (): void => {
    void import("../settings/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: {
          companyId,
          accountId,
          bookedCurrency:
            data?.settings?.bookedCurrency ?? data?.selectedCurrency,
          foreignCurrency: data?.settings?.foreignCurrency ?? undefined,
          maxFxDifference: data?.settings?.maxFxDifference ?? undefined,
          maxFxBps: data?.settings?.maxFxBps ?? undefined,
          maxDateDistanceDays: data?.settings?.maxDateDistanceDays ?? 7,
          gainAccountId: data?.settings?.gainAccountId ?? undefined,
          lossAccountId: data?.settings?.lossAccountId ?? undefined,
          feeAccountId: data?.settings?.feeAccountId ?? undefined,
        },
      }),
    );
  };
  const openCandidates = (lineId: string, advance?: boolean): void => {
    if (!data?.selectedCompanyId) {
      return;
    }
    const appliedCompany = data.selectedCompanyId;
    void (async (): Promise<void> => {
      const { default: candidates } = await import("../candidates/definition");
      // Save both the URL and the navigation stack entry before opening a payment.
      if (toolAliasFromPathname(getCurrentPathname()) === BANK_LIST_ALIAS) {
        replace(definition.GET, {
          data: {
            companyId: appliedCompany,
            accountId: data.selectedAccountId ?? undefined,
            statementId:
              form.getValues("statementId") ??
              data.statementComparison?.id ??
              "all",
            bookedFrom,
            bookedThrough,
            status: activeStatus,
            search: data.appliedSearch,
            page: data.currentPage,
          },
        });
      }
      push(candidates.GET, {
        data: { companyId: appliedCompany, lineId, advance },
      });
    })();
  };
  const statement = companyWide ? undefined : data?.statementComparison;
  const openLedger = (opening: boolean): void => {
    if (!accountId || !statement) {
      return;
    }
    const openingDay = new Date(statement.startDate);
    openingDay.setUTCDate(openingDay.getUTCDate() - 1);
    void import("@/chart-of-accounts/ledger/[accountId]/definition").then(
      ({ default: ledger }) =>
        push(ledger.GET, {
          urlPathParams: { accountId },
          data: {
            dateFrom: opening
              ? new Date("0001-01-01")
              : new Date(statement.startDate),
            dateTo: opening ? openingDay : new Date(statement.endDate),
          },
        }),
    );
  };
  const selectAccount = (id: string): void => {
    form.setValue("accountId", id, { shouldDirty: true });
    form.setValue("statementId", undefined, { shouldDirty: true });
    submitPage(1);
  };
  const lines = data?.lines ?? [];
  const bankReference = (line: (typeof lines)[number]): string | null =>
    line.sourceReference ||
    (/^(?:(?:hash|id):)?[a-f0-9]{64}$/u.test(line.transactionId)
      ? null
      : line.transactionId);
  const lineLabel = (line: (typeof lines)[number]): string =>
    line.counterparty ||
    line.description ||
    bankReference(line) ||
    t("fields.line");
  const isMatchedLine = (line: (typeof lines)[number]): boolean =>
    line.isMatched ?? Boolean(line.matchedAt || line.matchKind);
  const statusLabel = (line: (typeof lines)[number]): string =>
    isMatchedLine(line)
      ? t((line.splitCount ?? 0) > 1 ? "ui.splitMatched" : "ui.matched")
      : t("ui.unmatched");
  const exportPage = (): void => {
    const dateColumn = t("fields.bookedDate");
    const accountColumn = t("fields.account");
    const counterpartyColumn = t("statement.columns.counterparty");
    const referenceColumn = t("statement.columns.id");
    const descriptionColumn = t("fields.description");
    const amountColumn = t("fields.amount");
    const currencyColumn = t("fields.currency");
    const statusColumn = t("fields.status");
    const columns = [
      dateColumn,
      accountColumn,
      counterpartyColumn,
      referenceColumn,
      descriptionColumn,
      amountColumn,
      currencyColumn,
      statusColumn,
    ];
    downloadFile(
      "bank-transactions.csv",
      senseTableCsv(
        columns,
        lines.map((line) => ({
          key: line.id,
          cells: Object.fromEntries<string | null>([
            [dateColumn, line.bookedDate],
            [
              accountColumn,
              line.accountName ?? data?.selectedAccountName ?? null,
            ],
            [counterpartyColumn, line.counterparty ?? null],
            [referenceColumn, bankReference(line)],
            [descriptionColumn, line.description ?? null],
            [amountColumn, line.amount],
            [currencyColumn, line.currency],
            [statusColumn, statusLabel(line)],
          ]),
        })),
        {
          source: "bank-statement-lines",
          page: String(data?.currentPage ?? 1),
          rows: String(lines.length),
        },
      ),
      "text/csv;charset=utf-8",
    );
  };
  const beginAccept = (suggestions: Suggestion[]): void => {
    if (
      data?.selectedCompanyId &&
      data.selectedAccountId &&
      suggestions.length
    ) {
      setOutcome(undefined);
      setSkipped([]);
      setPending({
        companyId: data.selectedCompanyId,
        accountId: data.selectedAccountId,
        suggestions,
      });
    }
  };
  const chosen = (pending?.suggestions ?? []).filter(
    ({ lineId }) => !skipped.includes(lineId),
  );
  const accept = async (): Promise<void> => {
    if (!pending || chosen.length === 0 || mutation.isPending) {
      return;
    }
    const { companyId: bookedCompany, accountId: bookedAccount } = pending;
    const result = await mutation.mutateAsync({
      requestData: {
        companyId: bookedCompany,
        accountId: bookedAccount,
        selected: chosen,
        dryRun: false,
      },
    });
    setPending(undefined);
    if (!result.success) {
      setOutcome({ title: result.message, warning: true });
      return;
    }
    const booked = new Set(
      result.data.items.flatMap(({ applied, lineId }) =>
        applied ? [lineId] : [],
      ),
    );
    const count = result.data.matchedCount;
    const remaining = chosen.length - count;
    setOutcome({
      title:
        remaining > 0
          ? t("workList.partial", { count, remaining })
          : t("workList.accepted", { count }),
      warning: remaining > 0,
      undo:
        booked.size > 0
          ? {
              companyId: bookedCompany,
              accountId: bookedAccount,
              matches: chosen.filter(({ lineId }) => booked.has(lineId)),
            }
          : undefined,
    });
  };
  const undoAccepted = async (): Promise<void> => {
    const undo = outcome?.undo;
    if (!undo || mutation.isPending) {
      return;
    }
    const result = await mutation.mutateAsync({
      requestData: {
        companyId: undo.companyId,
        accountId: undo.accountId,
        undo: undo.matches,
        dryRun: false,
      },
    });
    setOutcome(
      result.success
        ? {
            title: t("autoMatch.undone", {
              count: result.data.undoneCount ?? undo.matches.length,
            }),
            warning: false,
          }
        : { title: result.message, warning: true, undo },
    );
  };
  const acceptable = lines.flatMap(({ suggestion }) =>
    suggestion?.canAccept ? [suggestion] : [],
  );
  const hintText = ({
    targetType,
    target,
  }: NonNullable<BankLine["hint"]>): string =>
    t("workList.maybe", {
      target:
        targetType === "journal_line"
          ? target
          : `${t(`split.types.${targetType}`)} ${target}`,
    });
  const rows = lines.map((line) => {
    const { suggestion } = line;
    const target = suggestion?.targetDescription ?? suggestion?.targetLabel;
    const date = formatDocDate(line.bookedDate, locale);
    const amount = (
      <Span
        className={cn(
          "font-medium tabular-nums",
          !line.amount.startsWith("-") && "text-success",
        )}
      >
        {formatStatementMoney(line.amount, line.currency, locale)}
      </Span>
    );
    const open =
      interactive && !companyWide
        ? (): void => openCandidates(line.id)
        : undefined;
    const isMatched = isMatchedLine(line);
    const summary = [line.description, line.sourceReference]
      .filter((part) => part && part !== lineLabel(line))
      .join(" · ");
    const party = (
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span className="font-medium">{lineLabel(line)}</Span>
        {summary && (
          <Span className="line-clamp-1 text-xs text-muted-foreground">
            {summary}
          </Span>
        )}
      </Div>
    );
    const answer = isMatched ? (
      <StatusPill
        status="matched"
        variant="success"
        label={statusLabel(line)}
      />
    ) : suggestion && target ? (
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span>{t(`workList.target.${suggestion.targetType}`, { target })}</Span>
        <Span className="text-xs text-muted-foreground">
          {t(`autoMatch.basis.${suggestion.basis}`)}
        </Span>
        <SuggestionNotes item={suggestion} />
      </Div>
    ) : line.hint ? (
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span>{hintText(line.hint)}</Span>
        <Span className="text-xs text-muted-foreground">
          {line.hint.reasons
            .map((reason) => t(`reconcile.reasons.${reason}`))
            .join(" · ")}
        </Span>
      </Div>
    ) : (
      <Span className="text-muted-foreground">{t("workList.none")}</Span>
    );
    const day = <Span className="whitespace-nowrap">{date}</Span>;
    return {
      id: line.id,
      line,
      onOpen: open,
      cells: {
        date: day,
        account: line.accountName,
        party,
        amount,
        answer,
        open: open && (
          <ChevronRight
            className="size-4 text-muted-foreground rtl:rotate-180"
            aria-hidden="true"
          />
        ),
      },
    };
  });

  const recon = data?.bookingRange ? undefined : data?.reconciliationStatus;
  const matches = data?.statementCounts?.matched ?? recon?.matchedLines ?? 0;
  const count = data?.statementCounts?.total ?? recon?.totalLines ?? 0;
  const openCount = count - matches;
  const tabCounts = { open: openCount, matched: matches, all: count };
  const hasBankActivity = count > 0 || Boolean(data?.statementPeriods?.length);
  const isEmptyAccount = Boolean(recon) && !hasBankActivity;
  const noBankAccounts =
    Boolean(companyId) &&
    data?.selectedCompanyId === companyId &&
    data?.accountStatuses?.length === 0;
  const firstOpen = companyWide
    ? undefined
    : lines.find((line) => !isMatchedLine(line));
  const canAcceptSuggestions =
    Boolean(data?.canManage) && acceptable.length > 0;
  const startMatching =
    data?.canManage && firstOpen && !data.appliedSearch
      ? {
          label: t("workList.start", {
            count: data.reconciliationStatus?.unmatchedLines ?? openCount,
          }),
          run: (): void => openCandidates(firstOpen.id, true),
        }
      : undefined;
  const bankFigures = companyId && data?.view && (
    <SenseDashboardWidget
      inline
      visibleBlock={({ result, problem }) => Boolean(result || problem)}
      onOpenLink={(link) => {
        if (link.tool !== BANK_LIST_ALIAS || !link.data) {
          return false;
        }
        const {
          accountId: target,
          status,
          bookedFrom: targetFrom,
          bookedThrough: targetThrough,
          statementId,
        } = link.data;
        if (typeof target === "string" && target !== accountId) {
          selectAccount(target);
          return true;
        }
        if (status === "open" || status === "matched" || status === "all") {
          form.setValue(
            "bookedFrom",
            typeof targetFrom === "string" ? targetFrom : undefined,
            { shouldDirty: true },
          );
          form.setValue(
            "bookedThrough",
            typeof targetThrough === "string" ? targetThrough : undefined,
            { shouldDirty: true },
          );
          form.setValue(
            "statementId",
            typeof statementId === "string" ? statementId : undefined,
            { shouldDirty: true },
          );
          form.setValue("search", undefined, { shouldDirty: true });
          submitStatus(status);
          return true;
        }
        return false;
      }}
    />
  );

  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("list.title")}
        subtitle={
          companyWide || !interactive
            ? ((companyWide
                ? data?.selectedCompanyName
                : data?.selectedAccountName) ?? t("list.description"))
            : undefined
        }
        actions={
          interactive ? (
            <Div className="contents">
              {data?.canManage && isEmptyAccount && (
                <Button type="button" size="sm" onClick={openOpeningBalance}>
                  {openingT("bank.title")}
                </Button>
              )}
              <ControlPanelActionsMenu
                locale={locale}
                label={t("reconcile.moreOptions")}
                actions={[
                  ...(!companyWide && data?.canManage && !noBankAccounts
                    ? [
                        {
                          id: "import",
                          label: t("ui.importAction"),
                          run: openImport,
                        },
                      ]
                    : []),
                  ...(!companyWide && startMatching
                    ? [{ id: "review", ...startMatching }]
                    : []),
                  ...(data?.canManage && !isEmptyAccount
                    ? [
                        {
                          id: "opening-balance",
                          label: openingT("bank.title"),
                          run: openOpeningBalance,
                        },
                      ]
                    : []),
                  ...(lines.length > 0
                    ? [
                        {
                          id: "download",
                          label: t("ui.downloadPage"),
                          run: exportPage,
                        },
                      ]
                    : []),
                  ...(!companyWide && canAcceptSuggestions
                    ? [
                        {
                          id: "accept-suggestions",
                          label:
                            acceptable.length === 1
                              ? t("workList.accept")
                              : t("workList.acceptMany", {
                                  count: acceptable.length,
                                }),
                          run: () => beginAccept(acceptable),
                        },
                      ]
                    : []),
                  ...(!companyWide && platformAdmin && data?.selectedCompanyId
                    ? [
                        {
                          id: "private",
                          label: privacyT("openInbox"),
                          run: openPrivateReview,
                        },
                      ]
                    : []),
                  ...(!companyWide && canConnectBank && !noBankAccounts
                    ? [
                        {
                          id: "connections",
                          label: t("ui.connectionsAction"),
                          run: openConnections,
                        },
                      ]
                    : []),
                  ...(!companyWide && platformAdmin && data?.canManage
                    ? [
                        {
                          id: "settings",
                          label: t("adjustment.settings"),
                          run: openSettings,
                        },
                      ]
                    : []),
                  ...(!companyWide &&
                  data?.canManage &&
                  accountId &&
                  !isEmptyAccount
                    ? [
                        {
                          id: "auto-match",
                          label: t("autoMatch.action"),
                          run: openAutoMatch,
                        },
                      ]
                    : []),
                ]}
              />
            </Div>
          ) : undefined
        }
      />
      {interactive && !companyWide && (
        <Div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            appliedLabel={
              data?.selectedCompanyId === companyId
                ? data?.selectedCompanyName
                : undefined
            }
            onSelect={(id) => {
              if (id !== companyId) {
                form.reset({ companyId: id, page: 1 });
                onSubmit?.();
              }
            }}
          />
          <BankAccountPicker
            companyId={companyId}
            accountId={accountId}
            accountStatuses={
              data?.selectedCompanyId === companyId
                ? data?.accountStatuses
                : undefined
            }
            accountName={
              data?.selectedAccountId === accountId
                ? data?.selectedAccountName
                : undefined
            }
            onSelect={selectAccount}
          />
          {interactive &&
            !companyWide &&
            Boolean(data?.statementPeriods?.length) && (
              <Select
                value={statement?.id ?? "all"}
                onValueChange={(id) => {
                  if (
                    id === "all" ||
                    data?.statementPeriods?.some((period) => period.id === id)
                  ) {
                    form.setValue("statementId", id, { shouldDirty: true });
                    submitPage(1);
                  }
                }}
              >
                <SelectTrigger
                  aria-label={t("balances.period")}
                  className="w-fit"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("balances.allImports")}
                  </SelectItem>
                  {data?.statementPeriods?.map((period) => (
                    <SelectItem key={period.id} value={period.id}>
                      {formatStatementPeriod(period, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data?.bookingRange && (
        <SectionGroup title={t("fields.bookedDate")}>
          <DetailGrid columns={2}>
            {data.bookingRange.from && (
              <DetailField
                label={frameworkT("widgets.formFields.common.startDate")}
                value={formatDocDate(data.bookingRange.from, locale)}
              />
            )}
            {data.bookingRange.through && (
              <DetailField
                label={frameworkT("widgets.formFields.common.endDate")}
                value={formatDocDate(data.bookingRange.through, locale)}
              />
            )}
            <DetailField
              label={t("fields.status")}
              value={statusLabels[activeStatus]}
            />
          </DetailGrid>
        </SectionGroup>
      )}
      {outcome && (
        <ResultBanner
          variant={outcome.warning ? "warning" : "success"}
          title={outcome.title}
        >
          {outcome.undo && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-1 w-fit"
              disabled={mutation.isPending}
              onClick={() => void undoAccepted()}
            >
              {t("autoMatch.undo")}
            </Button>
          )}
        </ResultBanner>
      )}
      {interactive &&
        (companyWide || (data?.selectedAccountId && !isEmptyAccount)) && (
          <Div className="flex flex-wrap items-center gap-1 @2xl:gap-2">
            {!companyWide && (
              <Div className="flex flex-wrap gap-1">
                {(["open", "matched", "all"] as const).map((status) => (
                  <Button
                    key={status}
                    type="button"
                    size="sm"
                    variant={status === activeStatus ? "secondary" : "ghost"}
                    aria-pressed={status === activeStatus}
                    onClick={() => submitStatus(status)}
                  >
                    {statusLabels[status]}
                    <Span className="ms-0.5 tabular-nums text-muted-foreground">
                      {tabCounts[status].toLocaleString(locale)}
                    </Span>
                  </Button>
                ))}
              </Div>
            )}
            {!companyWide && (
              <Div className="min-w-0 basis-full @2xl:flex-1 @2xl:basis-0">
                <ControlPanelSearch
                  locale={locale}
                  searchable
                  placeholder={t("ui.searchPlaceholder")}
                  value={search}
                  maxLength={120}
                  onSearch={(value) => {
                    form.setValue("search", value || undefined, {
                      shouldDirty: true,
                    });
                    submitPage(1);
                  }}
                  facets={[]}
                  favorites={
                    preference.saved
                      ? [
                          {
                            id: "bank-saved",
                            label: panelT("savedSearch"),
                            active: false,
                            onSelect: restoreFilters,
                          },
                        ]
                      : []
                  }
                  onSaveFavorite={
                    !user.isPublic && preference.loaded
                      ? () => {
                          const statementId = form.getValues("statementId");
                          preference.save({
                            filters: {
                              status: activeStatus,
                              ...(statementId ? { statementId } : {}),
                            },
                          });
                        }
                      : undefined
                  }
                />
              </Div>
            )}
          </Div>
        )}
      {data?.selectedAccountId || (companyWide && data?.bookingRange) ? (
        rows.length > 0 ? (
          <RecordTable
            label={t("list.title")}
            columns={[
              { id: "date", label: t("fields.bookedDate") },
              ...(companyWide
                ? [{ id: "account", label: t("fields.account") }]
                : []),
              { id: "party", label: t("statement.columns.counterparty") },
              { id: "amount", label: t("fields.amount"), numeric: true },
              {
                id: "answer",
                label: t(
                  activeStatus === "open"
                    ? "workList.suggestion"
                    : "fields.status",
                ),
              },
              ...(!interactive || companyWide
                ? []
                : [{ id: "open", label: "" }]),
            ]}
            rows={rows}
            compact={
              <Div className="flex flex-col divide-y rounded-lg border bg-card">
                {rows.map(({ id, cells, onOpen, line }) => {
                  const content = (
                    <>
                      <Span className="flex items-start justify-between gap-3">
                        <Span className="min-w-0 truncate font-medium">
                          {lineLabel(line)}
                        </Span>
                        <Span className="shrink-0">{cells.amount}</Span>
                      </Span>
                      <Span className="flex items-start justify-between gap-3 text-xs text-muted-foreground">
                        <Span className="min-w-0 truncate">
                          {line.suggestion?.targetDescription ??
                            line.suggestion?.targetLabel ??
                            (line.hint && hintText(line.hint)) ??
                            (activeStatus === "open" && !isMatchedLine(line)
                              ? t("workList.none")
                              : statusLabel(line))}
                          {companyWide && cells.account
                            ? ` · ${line.accountName}`
                            : ""}
                        </Span>
                        {cells.date}
                      </Span>
                      {line.suggestion && (
                        <SuggestionNotes item={line.suggestion} />
                      )}
                    </>
                  );
                  return onOpen ? (
                    <Button
                      key={id}
                      type="button"
                      size="unset"
                      variant="ghost"
                      className="h-auto min-h-12 w-full flex-col items-stretch gap-1 rounded-none px-3 py-2 text-start font-normal"
                      onClick={onOpen}
                    >
                      {content}
                    </Button>
                  ) : (
                    <Div
                      key={id}
                      className="flex flex-col gap-1 px-3 py-2 text-sm"
                    >
                      {content}
                    </Div>
                  );
                })}
              </Div>
            }
          />
        ) : data?.appliedSearch ? (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={t("ui.noSearchResults")}
            message={panelT("noRecordsHint")}
            action={
              interactive
                ? {
                    label: t("ui.clearSearch"),
                    onClick: clearSearch,
                  }
                : undefined
            }
          />
        ) : companyWide ? (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={
              activeStatus === "open"
                ? t("ui.empty")
                : frameworkT("widgets.chart.noDataAvailable")
            }
          />
        ) : activeStatus === "open" && count > 0 ? (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={t("ui.allMatchedTitle")}
            message={t("ui.allMatchedHint")}
            action={
              interactive
                ? {
                    label: t("ui.showAllLines"),
                    onClick: () => submitStatus("all"),
                    variant: "outline",
                  }
                : undefined
            }
          />
        ) : activeStatus === "matched" && hasBankActivity ? (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={t("ui.noMatchedLines")}
            action={
              interactive
                ? {
                    label: t("ui.showAllLines"),
                    onClick: () => submitStatus("all"),
                    variant: "outline",
                  }
                : undefined
            }
          />
        ) : (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={t(isEmptyAccount ? "ui.noTransactions" : "ui.empty")}
            message={t("ui.emptyHint")}
            action={
              interactive && data.canManage
                ? {
                    label: t("ui.importAction"),
                    onClick: openImport,
                  }
                : undefined
            }
            secondaryAction={
              interactive && canConnectBank && !isEmptyAccount
                ? {
                    label: t("ui.connectionsAction"),
                    onClick: openConnections,
                    variant: "outline",
                  }
                : undefined
            }
          />
        )
      ) : !companyWide && noBankAccounts ? (
        <EmptyBlock
          size="compact"
          className="rounded-lg border bg-card"
          title={t("ui.noAccounts")}
          message={t("ui.noAccountsHint")}
          action={
            interactive
              ? { label: t("ui.openAccounting"), onClick: openAccounting }
              : undefined
          }
        />
      ) : bankFigures && (data?.accountStatuses?.length ?? 0) > 1 ? null : (
        <EmptyBlock
          size="compact"
          className="rounded-lg border border-dashed"
          title={t(
            data?.selectedCompanyId ? "ui.chooseBankAccount" : "ui.chooseScope",
          )}
          message={
            data?.selectedCompanyId
              ? t("ui.chooseBankAccountHint")
              : canConnectBank
                ? t("ui.chooseScopeHint")
                : t("ui.chooseScopeHintImport")
          }
          action={
            !interactive
              ? undefined
              : canConnectBank
                ? {
                    label: t("ui.connectionsAction"),
                    onClick: openConnections,
                    variant: "outline",
                  }
                : {
                    label: t("ui.importAction"),
                    onClick: openImport,
                    variant: "outline",
                  }
          }
        />
      )}
      {recon && !statement && count > 0 && !data?.statementPeriods?.length && (
        <P className="text-xs text-muted-foreground">
          {t("balances.unverifiedHint")}
        </P>
      )}
      <AlertDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) {
            setPending(undefined);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.suggestions.length === 1
                ? t("workList.review")
                : t("workList.acceptMany", {
                    count: pending?.suggestions.length ?? 0,
                  })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                pending?.suggestions.length === 1
                  ? "workList.confirmOne"
                  : "workList.confirmSummary",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Div className="flex max-h-[50vh] flex-col divide-y overflow-y-auto rounded-lg border">
            {pending?.suggestions.map((suggestion) => {
              const { lineId } = suggestion;
              const line = lines.find(({ id }) => id === lineId);
              const name = line ? lineLabel(line) : suggestion.targetLabel;
              const included = !skipped.includes(lineId);
              return (
                <Div key={lineId} className="flex items-start gap-3 p-3">
                  <Checkbox
                    id={`accept-${lineId}`}
                    className="mt-0.5"
                    checked={included}
                    disabled={mutation.isPending}
                    onCheckedChange={(checked) =>
                      setSkipped((ids) =>
                        checked
                          ? ids.filter((id) => id !== lineId)
                          : [...ids, lineId],
                      )
                    }
                  />
                  <Label
                    htmlFor={`accept-${lineId}`}
                    className={cn(
                      "flex min-w-0 flex-1 cursor-pointer flex-col gap-1 font-normal",
                      !included && "opacity-50",
                    )}
                  >
                    <Span className="flex items-baseline justify-between gap-3">
                      <Span className="min-w-0 font-medium">{name}</Span>
                      <Span className="shrink-0 font-medium tabular-nums">
                        {formatStatementMoney(
                          suggestion.amount,
                          suggestion.currency,
                          locale,
                        )}
                      </Span>
                    </Span>
                    <Span className="text-xs text-muted-foreground">
                      {[
                        formatDocDate(suggestion.bookedDate, locale),
                        t(`workList.target.${suggestion.targetType}`, {
                          target:
                            suggestion.targetDescription ??
                            suggestion.targetLabel,
                        }),
                      ].join(" · ")}
                    </Span>
                    <SuggestionNotes item={suggestion} />
                  </Label>
                </Div>
              );
            })}
          </Div>
          <BillRuns
            companyId={companyId}
            billIds={(pending?.suggestions ?? []).flatMap(
              ({ lineId, targetType, targetId }) =>
                targetType === "bill" && !skipped.includes(lineId)
                  ? [targetId]
                  : [],
            )}
            effect="bank"
          />
          <AlertDialogFooter>
            {pending?.suggestions.length === 1 && (
              <Button
                type="button"
                variant="ghost"
                disabled={mutation.isPending}
                onClick={() => {
                  const suggestion = pending.suggestions[0];
                  if (suggestion) {
                    setPending(undefined);
                    openCandidates(suggestion.lineId);
                  }
                }}
              >
                {t("workList.reviewDetails")}
              </Button>
            )}
            <AlertDialogCancel disabled={mutation.isPending}>
              {frameworkT("widgets.endpointRenderer.cancel")}
            </AlertDialogCancel>
            <Button
              type="button"
              disabled={mutation.isPending || chosen.length === 0}
              onClick={() => void accept()}
            >
              {chosen.length > 1
                ? t("workList.acceptMany", { count: chosen.length })
                : t("workList.accept")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {data && data.pageCount > 1 && (
        <Div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!interactive || data.currentPage <= 1}
            onClick={() => submitPage(data.currentPage - 1)}
          >
            {t("ui.previous")}
          </Button>
          <Span>
            {data.currentPage} / {data.pageCount}
          </Span>
          <Button
            type="button"
            variant="outline"
            disabled={!interactive || data.currentPage >= data.pageCount}
            onClick={() => submitPage(data.currentPage + 1)}
          >
            {t("ui.next")}
          </Button>
        </Div>
      )}
      {statement ? (
        <AdminFormMore title={t("balances.title")}>
          <Div className="col-span-full flex min-w-0 flex-col gap-3">
            <P className="text-sm text-muted-foreground">
              {formatStatementPeriod(statement, locale)}
            </P>
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                {Number(statement.openingDifference) !== 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openLedger(true)}
                  >
                    {t("balances.openingLedger")}
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openLedger(false)}
                >
                  {t("balances.periodLedger")}
                </Button>
                {count > matches && activeStatus !== "open" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => submitStatus("open")}
                  >
                    {t("balances.reviewUnmatched")}
                  </Button>
                )}
              </Div>
            )}
            <P className="text-sm text-muted-foreground">
              {t("balances.differenceHint")}
            </P>
          </Div>
        </AdminFormMore>
      ) : null}
      {bankFigures && (
        <AdminFormMore title={t("balances.overview")}>
          <Div className="col-span-full flex min-w-0 flex-col gap-3">
            {bankFigures}
          </Div>
        </AdminFormMore>
      )}
    </WidgetShell>
  );
}

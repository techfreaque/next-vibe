"use client";

import { useSenseView } from "next-vibe/dataflow/views/saved/use-sense-view";
import { senseTableCsv } from "next-vibe/dataflow/views/table/csv";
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
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { refreshBankLines } from "@/finance/document-cache";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import bankConnectionsDefinition from "../../bank-connections/definition";
import { scopedTranslation as privacyTranslation } from "../../bank-connections/privacy/i18n";
import autoMatchDefinition from "../auto-match/definition";
import { scopedTranslation } from "../i18n";
import { BankAccountPicker } from "../shared/account-picker";
import { BankPageHeader } from "../shared/page-header";
import {
  formatStatementMoney,
  formatStatementPeriod,
} from "../statement/display";
import type definition from "./definition";

type BankLine = (typeof definition.GET.types.ResponseOutput)["lines"][number];
type Suggestion = NonNullable<BankLine["suggestion"]>;

export function BankListWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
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
        {open ? (
          <Button
            type="button"
            variant="ghost"
            size="unset"
            className="h-auto justify-start whitespace-normal p-0 text-start font-medium hover:bg-transparent hover:underline"
            onClick={(event) => {
              event.stopPropagation();
              open();
            }}
          >
            {lineLabel(line)}
          </Button>
        ) : (
          <Span className="font-medium">{lineLabel(line)}</Span>
        )}
        {summary && (
          <Span className="text-xs text-muted-foreground">{summary}</Span>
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
      </Div>
    ) : (
      <Span className="text-muted-foreground">{t("workList.none")}</Span>
    );
    const action = !open ? undefined : isMatched ? (
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-label={`${t("reconcile.open")}: ${lineLabel(line)}`}
        onClick={(event) => {
          event.stopPropagation();
          open();
        }}
      >
        {t("reconcile.open")}
      </Button>
    ) : (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={(event) => {
          event.stopPropagation();
          if (suggestion?.canAccept) {
            beginAccept([suggestion]);
          } else {
            open();
          }
        }}
      >
        {t(
          suggestion?.canAccept
            ? "workList.review"
            : suggestion
              ? "workList.check"
              : "ui.matchRow",
        )}
      </Button>
    );
    const day = <Span className="whitespace-nowrap">{date}</Span>;
    const step = action && <Div className="flex justify-end">{action}</Div>;
    return {
      id: line.id,
      onOpen: open,
      cells: {
        date: day,
        account: line.accountName,
        party,
        amount,
        answer,
        action: step,
      },
    };
  });

  const recon = data?.bookingRange ? undefined : data?.reconciliationStatus;
  const matches = data?.statementCounts?.matched ?? recon?.matchedLines ?? 0;
  const count = data?.statementCounts?.total ?? recon?.totalLines ?? 0;
  const openCount = count - matches;
  const hasBankActivity = count > 0 || Boolean(data?.statementPeriods?.length);
  const isEmptyAccount = Boolean(recon) && !hasBankActivity;
  const noBankAccounts =
    Boolean(companyId) &&
    data?.selectedCompanyId === companyId &&
    data?.accountStatuses?.length === 0;
  const firstOpen = companyWide
    ? undefined
    : lines.find((line) => !isMatchedLine(line));
  const acceptAll = Boolean(data?.canManage) && acceptable.length > 1;
  const startMatching =
    data?.canManage && firstOpen && !data.appliedSearch
      ? {
          label: t("workList.start", { count: openCount }),
          run: (): void => openCandidates(firstOpen.id, true),
        }
      : undefined;
  const accountRows = (data?.accountStatuses ?? []).map((acct) => {
    const selectButton = interactive ? (
      <Button
        type="button"
        size="sm"
        variant={acct.accountId === accountId ? "default" : "outline"}
        onClick={() => selectAccount(acct.accountId)}
      >
        {t("ui.selectAccount")}
      </Button>
    ) : undefined;
    return {
      id: acct.accountId,
      cells: {
        account: `${acct.accountCode} ${acct.accountName}`,
        matched: acct.matchedLines,
        total: acct.totalLines,
        unmatched: acct.unmatchedLines,
        action: selectButton,
      },
      acct,
    };
  });

  const accountOverview = !data?.bookingRange && accountRows.length > 1 && (
    <SectionGroup title={t("reconciliation.accountsTitle")}>
      <RecordTable
        label={t("reconciliation.accountsTitle")}
        columns={[
          { id: "account", label: t("fields.account") },
          { id: "matched", label: t("reconciliation.matchedLines") },
          {
            id: "unmatched",
            label: t("reconciliation.unmatchedLines"),
            numeric: true,
          },
          { id: "total", label: t("fields.total"), numeric: true },
          { id: "action", label: "" },
        ]}
        rows={accountRows.map(({ id, cells }) => ({ id, cells }))}
        compact={
          <Div className="flex flex-col gap-2">
            {accountRows.map(({ id, acct }) => (
              <ListItem
                key={id}
                title={`${acct.accountCode} ${acct.accountName}`}
                subtitle={t("workList.overview", {
                  open: acct.unmatchedLines,
                  done: acct.matchedLines,
                  total: acct.totalLines,
                })}
                selected={acct.accountId === accountId}
                onClick={
                  interactive
                    ? (): void => selectAccount(acct.accountId)
                    : undefined
                }
              />
            ))}
          </Div>
        }
      />
    </SectionGroup>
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
              {!companyWide &&
                data?.canManage &&
                !isEmptyAccount &&
                !noBankAccounts && (
                  <Button
                    type="button"
                    size="sm"
                    variant={acceptAll || startMatching ? "outline" : "default"}
                    onClick={openImport}
                    aria-label={t("ui.importAction")}
                  >
                    <Span className="@3xl/cp:hidden">
                      {t("ui.importShort")}
                    </Span>
                    <Span className="hidden @3xl/cp:inline">
                      {t("ui.importAction")}
                    </Span>
                  </Button>
                )}
              {!companyWide &&
                (acceptAll ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => beginAccept(acceptable)}
                  >
                    {t("workList.acceptMany", { count: acceptable.length })}
                  </Button>
                ) : startMatching ? (
                  <Button type="button" size="sm" onClick={startMatching.run}>
                    {startMatching.label}
                  </Button>
                ) : null)}
              <ControlPanelActionsMenu
                locale={locale}
                actions={[
                  ...(lines.length > 0
                    ? [
                        {
                          id: "download",
                          label: t("ui.downloadPage"),
                          run: exportPage,
                        },
                      ]
                    : []),
                  ...(!companyWide && acceptAll && startMatching
                    ? [{ id: "start", ...startMatching }]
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
          {recon && hasBankActivity && (
            <Span className="text-sm text-muted-foreground tabular-nums">
              {t("workList.overview", {
                open: openCount,
                done: matches,
                total: count,
              })}
            </Span>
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
            <DetailField label={t("fields.total")} value={data.total} />
          </DetailGrid>
        </SectionGroup>
      )}
      {statement ? (
        <SectionGroup
          title={t("balances.title")}
          className="order-last @2xl:order-none"
        >
          <P className="text-sm text-muted-foreground">
            {formatStatementPeriod(statement, locale)}
          </P>
          <DetailGrid columns={3}>
            <DetailField
              label={t("balances.bankOpening")}
              value={formatStatementMoney(
                statement.openingBalance,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("balances.ledgerOpening")}
              value={formatStatementMoney(
                statement.ledgerOpening,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("balances.openingDifference")}
              value={formatStatementMoney(
                statement.openingDifference,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("balances.bankClosing")}
              value={formatStatementMoney(
                statement.closingBalance,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("balances.ledgerClosing")}
              value={formatStatementMoney(
                statement.ledgerClosing,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("balances.closingDifference")}
              value={formatStatementMoney(
                statement.closingDifference,
                statement.currency,
                locale,
              )}
            />
            <DetailField
              label={t("reconciliation.statementNet")}
              value={formatStatementMoney(
                statement.movement,
                statement.currency,
                locale,
              )}
            />
          </DetailGrid>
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
        </SectionGroup>
      ) : null}
      {!data?.selectedAccountId && accountOverview}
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
              ...(companyWide ? [] : [{ id: "action", label: "" }]),
            ]}
            rows={rows}
            compact={
              <Div className="flex flex-col divide-y rounded-lg border bg-card">
                {rows.map(({ id, cells }) => (
                  <Div key={id} className="flex flex-col gap-2 p-3 text-sm">
                    <Div className="flex items-start justify-between gap-3">
                      {cells.party}
                      <Div className="flex shrink-0 flex-col items-end gap-0.5">
                        {cells.amount}
                        <Span className="text-xs text-muted-foreground">
                          {cells.date}
                        </Span>
                      </Div>
                    </Div>
                    {companyWide && cells.account && (
                      <Span className="text-xs text-muted-foreground">
                        {cells.account}
                      </Span>
                    )}
                    <Div className="flex items-center justify-between gap-3">
                      {cells.answer}
                      <Div className="shrink-0">{cells.action}</Div>
                    </Div>
                  </Div>
                ))}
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
      ) : (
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
                  </Label>
                </Div>
              );
            })}
          </Div>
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
      {data?.selectedAccountId && accountOverview}
    </WidgetShell>
  );
}

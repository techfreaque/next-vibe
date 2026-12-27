"use client";

import {
  filterUserPermissionRoles,
  UserRole,
} from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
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
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as frameworkTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DocumentScopePicker } from "@/finance/document-list-ui";

import bankConnectionsDefinition from "../../bank-connections/definition";
import { BankAccountPicker } from "../account-picker";
import { BankPageHeader } from "../page-header";
import {
  formatStatementMoney,
  formatStatementPeriod,
} from "../statement-display";
import type definition from "./definition";

export function BankListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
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
  const openImport = (): void => {
    void (async (): Promise<void> => {
      const { default: create } = await import("../import/definition");
      push(create.POST, { data: { companyId, accountId } });
    })();
  };
  const openAutoMatch = (): void => {
    void import("../auto-match/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: { companyId, accountId, dryRun: true },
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
  const openCandidates = (lineId: string): void => {
    if (!data?.selectedCompanyId) {
      return;
    }
    const appliedCompany = data.selectedCompanyId;
    void (async (): Promise<void> => {
      const { default: candidates } = await import("../candidates/definition");
      push(candidates.GET, {
        data: { companyId: appliedCompany, lineId },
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
  const rows = (data?.lines ?? []).map((line) => {
    const amount = formatStatementMoney(line.amount, line.currency, locale);
    const amountCell = (
      <Span
        className={
          Number(line.amount) > 0 ? "text-success tabular-nums" : "tabular-nums"
        }
      >
        {amount}
      </Span>
    );
    const date = formatDocDate(line.bookedDate, locale);
    const onOpen =
      interactive && !companyWide
        ? (): void => openCandidates(line.id)
        : undefined;
    const isMatched =
      line.isMatched ?? Boolean(line.matchedAt || line.matchKind);
    const statusPill = (
      <Div className="flex flex-wrap gap-1">
        <StatusPill
          status={isMatched ? (line.matchKind ?? "matched") : "unmatched"}
          variant={isMatched ? "success" : "warning"}
          label={
            isMatched
              ? line.matchKind === "split"
                ? t("ui.splitMatched")
                : t("ui.matched")
              : t("ui.unmatched")
          }
        />
      </Div>
    );
    const matchButton = onOpen ? (
      <Button type="button" size="sm" variant="outline" onClick={onOpen}>
        {isMatched ? t("ui.review") : t("ui.matchRow")}
      </Button>
    ) : undefined;
    return {
      id: line.id,
      cells: {
        account: line.accountName,
        transactionId:
          line.counterparty ||
          line.description ||
          (/^(?:(?:hash|id):)?[a-f0-9]{64}$/u.test(line.transactionId)
            ? t("fields.line")
            : line.transactionId),
        date,
        amount: amountCell,
        status: statusPill,
        action: matchButton,
      },
      amount,
      onOpen,
    };
  });

  const recon = data?.bookingRange ? undefined : data?.reconciliationStatus;
  const matches = data?.statementCounts?.matched ?? recon?.matchedLines ?? 0;
  const count = data?.statementCounts?.total ?? recon?.totalLines ?? 0;
  const hasBankActivity = count > 0 || Boolean(data?.statementPeriods?.length);
  const isEmptyAccount = Boolean(recon) && !hasBankActivity;
  const noBankAccounts =
    Boolean(companyId) &&
    data?.selectedCompanyId === companyId &&
    data?.accountStatuses?.length === 0;
  const openCount = count - matches;
  const firstOpen = companyWide
    ? undefined
    : data?.lines.find(
        (line) =>
          !(line.isMatched ?? Boolean(line.matchedAt || line.matchKind)),
      );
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
        matched: `${acct.matchedLines} / ${acct.totalLines}`,
        unmatched: acct.unmatchedLines,
        action: selectButton,
      },
      acct,
    };
  });

  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("list.title")}
        subtitle={
          (companyWide
            ? data?.selectedCompanyName
            : data?.selectedAccountName) ?? t("list.description")
        }
        actions={
          interactive && !companyWide && !noBankAccounts ? (
            <Div className="flex flex-wrap gap-2">
              {canConnectBank && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openConnections}
                >
                  {t("ui.connectionsAction")}
                </Button>
              )}
              {platformAdmin && data?.canManage && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openSettings}
                >
                  {t("adjustment.settings")}
                </Button>
              )}
              {data?.canManage && accountId && !isEmptyAccount && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openAutoMatch}
                >
                  {t("autoMatch.action")}
                </Button>
              )}
              {data?.canManage && firstOpen && !data.appliedSearch && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openCandidates(firstOpen.id)}
                >
                  {t("reconcile.start", { count: openCount })}
                </Button>
              )}
              {data?.canManage && !isEmptyAccount && (
                <Button
                  type="button"
                  size="sm"
                  variant={firstOpen ? "outline" : "default"}
                  onClick={openImport}
                >
                  {t("ui.importAction")}
                </Button>
              )}
            </Div>
          ) : undefined
        }
      />
      {interactive && !companyWide && (
        <Div className="flex min-w-0 flex-wrap items-start gap-2 rounded-lg border bg-card p-3">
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
            <SelectTrigger aria-label={t("balances.period")} className="w-fit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("balances.allImports")}</SelectItem>
              {data?.statementPeriods?.map((period) => (
                <SelectItem key={period.id} value={period.id}>
                  {formatStatementPeriod(period, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      {statement ? (
        <SectionGroup title={t("balances.title")}>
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
      ) : (
        recon &&
        count > 0 &&
        !data?.statementPeriods?.length && (
          // One notice for the whole import (not a badge on every row).
          <Div className="flex flex-wrap items-center gap-2">
            <StatusPill status="unverified" label={t("balances.unverified")} />
            <P className="text-sm text-muted-foreground">
              {t("balances.unverifiedHint")}
            </P>
          </Div>
        )
      )}
      {recon && hasBankActivity && (
        <Div className="grid gap-3 @sm:grid-cols-3">
          <MetricCard
            label={t("reconciliation.unmatchedLines")}
            value={count - matches}
            variant={count > matches ? "warning" : "success"}
          />
          <MetricCard
            label={t("reconciliation.matchedLines")}
            value={`${matches} / ${count}`}
          />
          {statement && (
            <MetricCard
              label={t("reconciliation.statementNet")}
              value={formatStatementMoney(
                statement.movement,
                statement.currency,
                locale,
              )}
            />
          )}
        </Div>
      )}
      {!data?.bookingRange && accountRows.length > 1 && (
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
              { id: "action", label: "" },
            ]}
            rows={accountRows.map(({ id, cells }) => ({ id, cells }))}
            compact={
              <Div className="flex flex-col gap-2">
                {accountRows.map(({ id, acct }) => (
                  <ListItem
                    key={id}
                    title={`${acct.accountCode} ${acct.accountName}`}
                    subtitle={`${acct.matchedLines}/${acct.totalLines}`}
                    selected={acct.accountId === accountId}
                    onClick={
                      interactive
                        ? () => selectAccount(acct.accountId)
                        : undefined
                    }
                  />
                ))}
              </Div>
            }
          />
        </SectionGroup>
      )}
      {data?.selectedAccountId &&
        interactive &&
        !companyWide &&
        !isEmptyAccount && (
          <Div className="flex flex-wrap items-center justify-between gap-2">
            <Div className="flex flex-wrap gap-2">
              {(["open", "matched", "all"] as const).map((statusVal) => (
                <Button
                  key={statusVal}
                  type="button"
                  size="sm"
                  variant={activeStatus === statusVal ? "default" : "outline"}
                  onClick={() => submitStatus(statusVal)}
                >
                  {statusLabels[statusVal]}
                </Button>
              ))}
            </Div>
            <Div className="flex w-full min-w-0 gap-2 @sm:w-auto">
              <Input
                type="text"
                className="min-w-0"
                aria-label={t("ui.search")}
                placeholder={t("ui.searchPlaceholder")}
                value={search}
                onChangeText={(value) => {
                  form.setValue("search", value, { shouldDirty: true });
                  form.setValue("page", 1, { shouldDirty: true });
                }}
              />
              <SubmitButtonWidget<typeof definition.GET>
                field={{ text: "ui.search", variant: "outline" }}
              />
              {data.appliedSearch && rows.length > 0 && (
                <Button type="button" variant="ghost" onClick={clearSearch}>
                  {t("ui.clearSearch")}
                </Button>
              )}
            </Div>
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
              { id: "transactionId", label: t("fields.description") },
              { id: "amount", label: t("fields.amount"), numeric: true },
              { id: "status", label: t("fields.status") },
              ...(companyWide ? [] : [{ id: "action", label: "" }]),
            ]}
            rows={rows.map(({ id, cells }) => ({ id, cells }))}
            compact={
              <Div className="flex flex-col gap-2">
                {rows.map((row) => (
                  <ListItem
                    key={row.id}
                    title={row.cells.transactionId}
                    subtitle={
                      companyWide && row.cells.account
                        ? `${row.cells.date} · ${row.cells.account}`
                        : row.cells.date
                    }
                    badges={row.cells.status}
                    meta={row.cells.amount}
                    onClick={row.onOpen}
                  />
                ))}
              </Div>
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
        ) : data?.appliedSearch ? (
          <EmptyBlock
            size="compact"
            className="rounded-lg border bg-card"
            title={t("ui.noSearchResults")}
            action={
              interactive
                ? {
                    label: t("ui.clearSearch"),
                    onClick: clearSearch,
                  }
                : undefined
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
          title={t("ui.chooseScope")}
          message={
            canConnectBank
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
    </WidgetShell>
  );
}

"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { serializeNavigationData } from "next-vibe/unified-ui/hooks/use-url-nav-stack";
import type { JSX } from "react";

import { BillStatus } from "@/payment/enum";
import { POS_SESSION_OPEN_ALIAS } from "@/pos/session/open/constants";
import posOpen from "@/pos/session/open/definition";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "@/subscription/admin/list/constants";

import { AdminTaskHome } from "./admin-task-home";
import type { AdminStartView, AdminTask } from "./admin-task-types";
import { TODAY_RENEWAL_STATUS, useAdminTodayData } from "./today/admin-read";
import { scopedTranslation } from "./today/i18n";
import { canOpenToday, canReadToday, type TodayViewer } from "./today/read";
import {
  countTodayItems,
  type TodayAction,
  TodayActionButton,
  TodayDone,
  TodayHeading,
  type TodayItem,
  type TodayOutcome,
  TodayPanel,
  TodayQueue,
  TodayReadState,
} from "./today/sections";

export interface AdminTodayProps {
  view?: AdminStartView;
  company?: { id: string; name: string };
  tasks?: readonly AdminTask[];
  onTask?: (task: AdminTask) => void;
  onCreateCompany?: () => void;
  onAttentionCount?: (count: number | undefined) => void;
}

interface BriefingValue {
  label: string;
  answer: string;
}

export function AdminRoleToday({
  viewer,
  view = "all",
  company,
  tasks,
  onTask,
  onCreateCompany,
  onAttentionCount,
}: AdminTodayProps & { viewer: TodayViewer }): JSX.Element {
  const { locale, onOpen } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const data = useAdminTodayData(viewer, view, company);
  const intlLocale = toIntlLocale(locale);
  const numbers = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const companyView = view === "accountant" || view === "support";

  const destinations = new Set<string>();
  const action = (
    alias: string,
    label: string,
    args?: Record<string, string>,
  ): TodayAction | undefined => {
    if (!canOpenToday(viewer, alias)) {
      return undefined;
    }
    destinations.add(alias);
    return { label, onClick: () => onOpen(alias, args) };
  };

  const queue: TodayItem[] = [];
  const addItem = (
    id: string,
    title: string,
    count: number | undefined,
    drill: { alias: string; label: string; args?: Record<string, string> },
    detail?: string,
  ): void => {
    if (!count || count < 0) {
      return;
    }
    const next = action(drill.alias, drill.label, drill.args);
    if (next) {
      queue.push({ id, title, count, detail, action: next });
    }
  };

  for (const { label, count, drill } of data.operationQueue?.items ?? []) {
    addItem(label, t(`operations.${label}`), count, {
      ...drill,
      label: t(
        label === "errorAlert"
          ? "operations.reviewErrors"
          : "operations.reviewTasks",
      ),
    });
  }
  addItem("renewals", t("admin.pastDue"), data.pastDue, {
    alias: SUBSCRIPTION_ADMIN_LIST_ALIAS,
    label: t("admin.reviewRenewals"),
    args: serializeNavigationData({ status: [TODAY_RENEWAL_STATUS] }),
  });
  if (company) {
    for (const bank of data.banks ?? []) {
      addItem(
        bank.accountId,
        t("admin.unmatched"),
        bank.unmatchedLines,
        {
          alias: "bank-statement-lines",
          label: t("admin.reviewLines"),
          args: {
            companyId: company.id,
            accountId: bank.accountId,
            status: "open",
          },
        },
        bank.accountName,
      );
    }
    addItem("received-bills", t("admin.receivedBills"), data.bills, {
      alias: "payment-bill-list",
      label: t("admin.reviewBills"),
      args: { companyId: company.id, status: BillStatus.RECEIVED },
    });
    if (
      data.canOpenTill &&
      data.tills?.openSessionsCount === 0 &&
      canReadToday(posOpen.POST, viewer)
    ) {
      for (const terminal of data.tills.terminals) {
        if (terminal.isActive && !terminal.hasOpenSession) {
          addItem(
            terminal.id,
            terminal.name,
            1,
            {
              alias: POS_SESSION_OPEN_ALIAS,
              label: t("admin.openTill"),
              args: serializeNavigationData({
                details: { terminalId: terminal.id },
              }),
            },
            terminal.location ?? t("admin.closedTill"),
          );
        }
      }
    }
  }

  const values: BriefingValue[] = [];
  const outcomes: TodayOutcome[] = [];
  let briefingAction: TodayAction | undefined;
  let briefingPending = false;
  let briefingIncomplete = false;
  let retryBriefing = data.retryQueue;

  if (view === "accountant") {
    if (data.banks) {
      values.push({
        label: t("admin.bankAccounts"),
        answer: numbers.format(data.banks.length),
      });
      const matched = data.banks.reduce(
        (total, bank) => total + bank.matchedLines,
        0,
      );
      if (matched > 0) {
        outcomes.push({
          id: "matched",
          title: t("admin.matched", { count: numbers.format(matched) }),
          detail: t("admin.allBankLines"),
        });
      }
    }
    if (data.bills !== undefined) {
      values.push({
        label: t("admin.receivedBills"),
        answer: numbers.format(data.bills),
      });
    }
    if (company) {
      briefingAction = action("accounting-dashboard", t("admin.openBooks"), {
        companyId: company.id,
      });
      briefingPending = data.pending;
      briefingIncomplete = data.partial;
    }
  } else if (view === "support") {
    if (data.tills && company) {
      values.push({
        label: t("admin.openTills"),
        answer: numbers.format(data.tills.openSessionsCount),
      });
      if (data.tills.salesByCurrency?.length) {
        values.push({
          label: t("admin.tillSales"),
          answer: data.tills.salesByCurrency
            .map(({ amount, currency }) =>
              formatMoney(amount, currency, intlLocale),
            )
            .join(" · "),
        });
      }
      if (data.tills.todayOrderCount > 0) {
        outcomes.push({
          id: "till-orders",
          title: t("admin.salesCompleted", {
            count: numbers.format(data.tills.todayOrderCount),
          }),
          detail: t("admin.todayUtc"),
        });
      }
      if (data.tills.refundsToday.count > 0) {
        outcomes.push({
          id: "till-refunds",
          title: t("admin.refundsIssued", {
            count: numbers.format(data.tills.refundsToday.count),
          }),
          detail: t("admin.todayUtc"),
        });
      }
    }
    if (company) {
      briefingAction = action("pos-dashboard", t("admin.openTillsView"), {
        companyId: company.id,
      });
    }
  } else {
    const { acquisition, money } = data.businessData ?? {};
    const revenue = money?.kpis.revenueUsd.value;
    const signups = acquisition?.kpis.signups.value;
    const payingCustomers = money?.kpis.payingCustomers.value;
    if (typeof revenue === "number") {
      values.push({
        label: t("admin.revenue"),
        answer: formatMoney(revenue, "USD", intlLocale),
      });
    }
    if (typeof signups === "number") {
      values.push({
        label: t("admin.signups"),
        answer: numbers.format(signups),
      });
    }
    if (typeof payingCustomers === "number") {
      values.push({
        label: t("admin.payingCustomers"),
        answer: numbers.format(payingCustomers),
      });
    }
    const firstChats = acquisition?.kpis.firstChats.value;
    if (typeof firstChats === "number" && firstChats > 0) {
      outcomes.push({
        id: "first-chats",
        title: t("admin.firstChats", { count: numbers.format(firstChats) }),
        detail: t("admin.todayUtc"),
      });
    }
    const args = { range: AnalyticsRange.CUSTOM, from: data.day, to: data.day };
    briefingAction = action("business-overview", t("admin.openBusiness"), args);
    briefingPending = data.businessPending;
    briefingIncomplete = data.businessEnabled && (!money || !acquisition);
    retryBriefing = data.retryBusiness;
  }

  const noCompany = companyView && !company;
  const queuePending = data.pending;
  const queuePartial =
    data.partial || !viewer.destinations || !data.hasQueueReads;
  const remaining = countTodayItems(queue);
  const title =
    queuePending || queuePartial || (noCompany && view === "accountant")
      ? t(`admin.question.${view}`)
      : remaining === 0
        ? t("admin.allClear")
        : remaining === 1
          ? t("admin.needsOne", { count: numbers.format(remaining) })
          : t("admin.needsMany", { count: numbers.format(remaining) });
  const shortcutRoutes = new Set<string>();
  const shortcuts = tasks?.filter((task) => {
    const route = [task.alias, task.preset].join(":");
    if (
      (task.scope === "company" && !company) ||
      destinations.has(task.alias) ||
      shortcutRoutes.has(route)
    ) {
      return false;
    }
    shortcutRoutes.add(route);
    return true;
  });
  return (
    <Div className="flex min-w-0 flex-col gap-6">
      <TodayHeading question={title} />
      <TodayPanel
        title={t(`admin.answer.${view}`)}
        detail={
          view === "all" || view === "ceo" || view === "support"
            ? t("admin.todayUtc")
            : company?.name
        }
        action={briefingAction}
      >
        {noCompany && (
          <Div className="flex flex-wrap items-center justify-between gap-3">
            <P className="text-sm text-muted-foreground leading-snug">
              {t("admin.selectCompany")}
            </P>
            {onCreateCompany && (
              <TodayActionButton
                action={{
                  label: t("admin.createCompany"),
                  onClick: onCreateCompany,
                }}
              />
            )}
          </Div>
        )}
        {values.length > 0 && (
          <Div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ label, answer }) => (
              <Div
                key={label}
                className="min-w-0 border-s-2 border-primary/40 ps-3"
              >
                <P className="text-xs text-muted-foreground leading-snug">
                  {label}
                </P>
                <P className="break-words text-xl font-semibold tabular-nums leading-snug">
                  {answer}
                </P>
              </Div>
            ))}
          </Div>
        )}
        {briefingIncomplete && (
          <TodayReadState
            t={t}
            pending={briefingPending}
            onRetry={retryBriefing}
          />
        )}
        {values.length === 0 &&
          !noCompany &&
          !briefingIncomplete &&
          (data.pending ? (
            <TodayReadState t={t} pending onRetry={retryBriefing} />
          ) : (
            <P className="text-sm text-muted-foreground leading-snug">
              {t("unavailable")}
            </P>
          ))}
      </TodayPanel>
      {(!noCompany || view === "support") && (
        <Div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <TodayQueue
            t={t}
            items={queue}
            numbers={numbers}
            pending={queuePending}
            partial={queuePartial}
            onRetry={data.partial ? data.retryQueue : undefined}
            onAttentionCount={onAttentionCount}
          />
          <TodayDone
            t={t}
            outcomes={outcomes}
            pending={data.pending || briefingPending}
            empty={t(
              data.pending || data.partial || briefingIncomplete
                ? "doneUnavailable"
                : "doneEmpty",
            )}
          />
        </Div>
      )}
      {onTask && shortcuts && (
        <AdminTaskHome
          title={t("shortcuts")}
          tasks={shortcuts}
          onTask={onTask}
        />
      )}
    </Div>
  );
}

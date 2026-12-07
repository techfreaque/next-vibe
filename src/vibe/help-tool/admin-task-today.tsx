"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentPathname,
  getCurrentSearch,
  getHistoryNavState,
} from "next-vibe/ui/lib/location";
import { setLocalItem } from "next-vibe/ui/lib/storage";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { serializeNavigationData } from "next-vibe/unified-ui/hooks/use-url-nav-stack";
import { type JSX, useState } from "react";

import { BillStatus } from "@/payment/enum";
import { POS_SESSION_OPEN_ALIAS } from "@/pos/session/open/constants";
import posOpen from "@/pos/session/open/definition";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "@/subscription/admin/list/constants";
import { scopedTranslation as subscriptionTranslation } from "@/subscription/i18n";

import { AdminTaskHome } from "./admin-task-home";
import { type AdminStartView, type AdminTask } from "./admin-task-types";
import { TODAY_RENEWAL_STATUS, useAdminTodayData } from "./today/admin-read";
import { scopedTranslation, type TodayT } from "./today/i18n";
import {
  computePriorDelta,
  formatUtcDayLabel,
  formatUtcTime,
  getAdminBriefingDrill,
  resolveAdminHeadlineState,
} from "./today/model";
import { canOpenToday, canReadToday, type TodayViewer } from "./today/read";
import {
  countTodayItems,
  type TodayAction,
  TodayActionButton,
  type TodayBriefingMetric,
  TodayBriefingTile,
  TodayDone,
  TodayFocusPane,
  TodayHeading,
  type TodayItem,
  type TodayItemSample,
  type TodayOutcome,
  TodayPanel,
  TodayQueue,
  TodayReadState,
} from "./today/sections";

const LENS_ORDER: readonly AdminStartView[] = [
  "all",
  "ceo",
  "accountant",
  "support",
];

export interface AdminTodayProps {
  view?: AdminStartView;
  company?: { id: string; name: string };
  tasks?: readonly AdminTask[];
  onTask?: (task: AdminTask) => void;
  onCreateCompany?: () => void;
  onAttentionCount?: (count: number | undefined) => void;
}

function formatComparison(
  t: TodayT,
  current: number,
  previous: number | null | undefined,
  formatValue: (value: number) => string,
  fallback: string,
): { text: string; tone: TodayBriefingMetric["tone"] } {
  const delta = computePriorDelta(current, previous);
  switch (delta.kind) {
    case "none":
      return { text: fallback, tone: "neutral" };
    case "flat":
      return {
        text: t("admin.unchangedYesterday", {
          value: formatValue(delta.previous),
        }),
        tone: "neutral",
      };
    case "upFromZero":
      return {
        text: t("admin.upFromZero", { value: formatValue(delta.previous) }),
        tone: "positive",
      };
    case "percent":
      return {
        text: t(
          delta.direction === "up" ? "admin.deltaUp" : "admin.deltaDown",
          {
            percent: String(delta.percent),
            value: formatValue(delta.previous),
          },
        ),
        tone: delta.direction === "up" ? "positive" : "negative",
      };
  }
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
  const { locale, logger, user, onOpen } = viewer;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: planT } = subscriptionTranslation.scopedT(locale);
  const { replaceState: replaceSilentHistory } = useSilentHistory();

  const isPlatformAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const [viewOverride, setViewOverride] = useState<{
    base: AdminStartView;
    selected: AdminStartView;
  }>();
  const activeView = viewOverride?.base === view ? viewOverride.selected : view;

  const selectLens = (nextView: AdminStartView): void => {
    setViewOverride({ base: view, selected: nextView });
    if (!user.isPublic && isPlatformAdmin) {
      setLocalItem(`admin-start-view:${user.id}`, nextView, logger);
      const search = new URLSearchParams(getCurrentSearch());
      search.set("lens", nextView);
      const query = search.toString();
      const pathname = getCurrentPathname();
      const url = query ? `${pathname}?${query}` : pathname;
      replaceSilentHistory(url, getHistoryNavState() ?? "");
    }
  };

  const data = useAdminTodayData(viewer, activeView, company);
  const intlLocale = toIntlLocale(locale);
  const numbers = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 2,
  });
  const dates = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" });
  const companyView = activeView === "accountant" || activeView === "support";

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

  const drillAction = (
    primary: ReturnType<typeof getAdminBriefingDrill>,
    label: string,
    fallback?: ReturnType<typeof getAdminBriefingDrill>,
  ): TodayAction | undefined => {
    if (primary) {
      const resolved = action(primary.alias, label, primary.args);
      if (resolved) {
        return resolved;
      }
    }
    if (fallback) {
      return action(fallback.alias, label, fallback.args);
    }
    return undefined;
  };

  const queue: TodayItem[] = [];
  const addItem = (
    item: Omit<TodayItem, "action"> & {
      drill: { alias: string; label: string; args?: Record<string, string> };
    },
  ): void => {
    if (!item.count || item.count < 0) {
      return;
    }
    const next = action(item.drill.alias, item.drill.label, item.drill.args);
    if (next) {
      queue.push({
        id: item.id,
        title: item.title,
        count: item.count,
        category: item.category,
        urgency: item.urgency,
        detail: item.detail,
        triageSummary: item.triageSummary,
        why: item.why,
        scopeHint: item.scopeHint,
        samples: item.samples,
        action: next,
      });
    }
  };

  const errorSamples: TodayItemSample[] = (data.errorSamples ?? [])
    .slice(0, 3)
    .map((log) => {
      const seenLabel = t("admin.lastSeen", {
        date: dates.format(new Date(log.createdAt)),
      });
      return {
        id: log.id,
        primary: log.message,
        secondary: log.endpoint ? `${log.endpoint} · ${seenLabel}` : seenLabel,
        meta: t("admin.errorHits", { count: numbers.format(log.occurrences) }),
      };
    });

  const taskSamples: TodayItemSample[] = (data.taskSamples ?? [])
    .slice(0, 3)
    .map((task) => ({
      id: task.id,
      primary: task.displayName,
      secondary: task.lastError ?? undefined,
      meta:
        task.consecutiveFailures > 0
          ? t("admin.taskFailures", {
              count: numbers.format(task.consecutiveFailures),
            })
          : undefined,
    }));

  for (const { label, count, drill } of data.operationQueue?.items ?? []) {
    const isError = label === "errorAlert";
    const triageSummary = isError
      ? typeof data.errorOccurrences === "number" && data.errorOccurrences > 0
        ? typeof data.errorAffectedUsers === "number" &&
          data.errorAffectedUsers > 0
          ? t("admin.triageSummary.errorWithUsers", {
              classes: numbers.format(count),
              occurrences: numbers.format(data.errorOccurrences),
              accounts: numbers.format(data.errorAffectedUsers),
            })
          : t("admin.triageSummary.errorWithVolume", {
              classes: numbers.format(count),
              occurrences: numbers.format(data.errorOccurrences),
            })
        : t("admin.triageSummary.errorDefault", {
            classes: numbers.format(count),
          })
      : t("admin.triageSummary.taskDefault", { count: numbers.format(count) });
    addItem({
      id: label,
      title: t(`operations.${label}`),
      count,
      category: t("admin.category.operations"),
      urgency: isError ? "high" : "medium",
      detail: t(`admin.rowSummary.${label}`),
      triageSummary,
      why: t(`admin.context.${label}`),
      scopeHint: t(`admin.scopeHint.${label}`),
      samples: isError ? errorSamples : taskSamples,
      drill: {
        ...drill,
        label: t(
          isError ? "operations.reviewErrors" : "operations.reviewTasks",
        ),
      },
    });
  }

  const pastDueSamples: TodayItemSample[] = (data.pastDueSamples ?? [])
    .slice(0, 3)
    .map((sub) => {
      const planLabel = planT(sub.planId);
      const customerLabel = sub.userName || sub.userEmail;
      return {
        id: sub.id,
        primary: customerLabel ? `${customerLabel} · ${planLabel}` : planLabel,
        secondary: sub.gracePeriodEndsAt
          ? t("admin.graceEnds", {
              date: dates.format(new Date(sub.gracePeriodEndsAt)),
            })
          : t("admin.overdue"),
        meta:
          typeof sub.lastPaymentAmount === "number" && sub.lastPaymentCurrency
            ? formatMoney(
                sub.lastPaymentAmount,
                sub.lastPaymentCurrency,
                intlLocale,
              )
            : undefined,
      };
    });

  const earliestGrace = (data.pastDueSamples ?? [])
    .flatMap((sub) => {
      if (!sub.gracePeriodEndsAt) {
        return [];
      }
      const date = new Date(sub.gracePeriodEndsAt);
      return Number.isNaN(date.valueOf()) ? [] : [date];
    })
    .toSorted((left, right) => left.getTime() - right.getTime())[0];

  if (data.pastDue !== undefined && data.pastDue > 0) {
    addItem({
      id: "renewals",
      title: t("admin.pastDue"),
      count: data.pastDue,
      category: t("admin.category.billing"),
      urgency: "high",
      detail: t("admin.rowSummary.pastDue"),
      triageSummary: earliestGrace
        ? t("admin.triageSummary.pastDueWithGrace", {
            count: numbers.format(data.pastDue),
            date: dates.format(earliestGrace),
          })
        : t("admin.triageSummary.pastDueDefault", {
            count: numbers.format(data.pastDue),
          }),
      why: t("admin.context.pastDue"),
      scopeHint: t("admin.scopeHint.pastDue"),
      samples: pastDueSamples,
      drill: {
        alias: SUBSCRIPTION_ADMIN_LIST_ALIAS,
        label: t("admin.reviewRenewals"),
        args: serializeNavigationData({ status: [TODAY_RENEWAL_STATUS] }),
      },
    });
  }

  if (company) {
    for (const bank of data.banks ?? []) {
      if (bank.unmatchedLines > 0) {
        addItem({
          id: bank.accountId,
          title: t("admin.unmatched"),
          count: bank.unmatchedLines,
          category: t("admin.category.accounting"),
          urgency: "medium",
          detail: bank.accountName,
          why: t("admin.context.unmatched"),
          scopeHint: `${company.name} · ${t("admin.scopeHint.unmatched")}`,
          drill: {
            alias: "bank-statement-lines",
            label: t("admin.reviewLines"),
            args: {
              companyId: company.id,
              accountId: bank.accountId,
              status: "open",
            },
          },
        });
      }
    }

    const billSamples: TodayItemSample[] = (data.billSamples ?? [])
      .slice(0, 3)
      .map((bill) => ({
        id: bill.id,
        primary: bill.supplierName,
        secondary: bill.dueDate
          ? t("admin.dueDate", { date: dates.format(new Date(bill.dueDate)) })
          : (bill.billNumber ?? undefined),
        meta: formatMoney(bill.billTotal, bill.currency, intlLocale),
      }));

    if (data.bills !== undefined && data.bills > 0) {
      addItem({
        id: "received-bills",
        title: t("admin.receivedBills"),
        count: data.bills,
        category: t("admin.category.accounting"),
        urgency: data.billSamples?.some((bill) => bill.isOverdue)
          ? "high"
          : "medium",
        detail: company.name,
        why: t("admin.context.receivedBills"),
        scopeHint: `${company.name} · ${t("admin.scopeHint.receivedBills")}`,
        samples: billSamples,
        drill: {
          alias: "payment-bill-list",
          label: t("admin.reviewBills"),
          args: { companyId: company.id, status: BillStatus.RECEIVED },
        },
      });
    }

    if (
      data.canOpenTill &&
      data.tills?.openSessionsCount === 0 &&
      canReadToday(posOpen.POST, viewer)
    ) {
      for (const terminal of data.tills.terminals) {
        if (terminal.isActive && !terminal.hasOpenSession) {
          addItem({
            id: terminal.id,
            title: terminal.name,
            count: 1,
            category: t("admin.category.pos"),
            urgency: "medium",
            detail: terminal.location ?? t("admin.closedTill"),
            why: t("admin.context.closedTill"),
            scopeHint: `${company.name} · ${t("admin.scopeHint.closedTill")}`,
            drill: {
              alias: POS_SESSION_OPEN_ALIAS,
              label: t("admin.openTill"),
              args: serializeNavigationData({
                details: { terminalId: terminal.id },
              }),
            },
          });
        }
      }
    }
  }

  const [selectedQueueId, setSelectedQueueId] = useState<string>();
  const resolvedSelectedId = queue.some((item) => item.id === selectedQueueId)
    ? selectedQueueId
    : queue[0]?.id;

  const metrics: TodayBriefingMetric[] = [];
  const outcomes: TodayOutcome[] = [];
  let briefingAction: TodayAction | undefined;
  let briefingPending = false;
  let briefingIncomplete = false;
  let retryBriefing = data.retryQueue;
  let subtitle: string | undefined;

  const drillContext = { day: data.day, companyId: company?.id };
  const businessFallback = {
    alias: "business-overview",
    args: { range: AnalyticsRange.CUSTOM, from: data.day, to: data.day },
  };

  if (activeView === "accountant") {
    if (data.banks && company) {
      const unmatchedTotal = data.banks.reduce(
        (total, bank) => total + bank.unmatchedLines,
        0,
      );
      const matched = data.banks.reduce(
        (total, bank) => total + bank.matchedLines,
        0,
      );
      metrics.push({
        id: "bank-accounts",
        label: t("admin.bankAccounts"),
        answer: numbers.format(data.banks.length),
        comparison: t("admin.unmatchedSummary", {
          count: numbers.format(unmatchedTotal),
        }),
        tone: unmatchedTotal > 0 ? "negative" : "neutral",
        action: drillAction(
          getAdminBriefingDrill("bankAccounts", drillContext),
          t("admin.bankAccounts"),
        ),
      });
      metrics.push({
        id: "matched-bank",
        label: t("admin.matchedBankLabel"),
        answer: numbers.format(matched),
        comparison: t("admin.allBankLines"),
        tone: "neutral",
        action: drillAction(
          getAdminBriefingDrill("matchedBank", drillContext),
          t("admin.matchedBankLabel"),
        ),
      });
      if (matched > 0) {
        outcomes.push({
          id: "matched",
          title: t("admin.matched", { count: numbers.format(matched) }),
          detail: t("admin.allBankLines"),
        });
      }
    }
    if (data.bills !== undefined && company) {
      metrics.push({
        id: "received-bills",
        label: t("admin.receivedBills"),
        answer: numbers.format(data.bills),
        comparison: company.name,
        tone: data.bills > 0 ? "negative" : "neutral",
        action: drillAction(
          getAdminBriefingDrill("receivedBills", drillContext),
          t("admin.receivedBills"),
        ),
      });
    }
    if (company) {
      briefingAction = action("accounting-dashboard", t("admin.openBooks"), {
        companyId: company.id,
      });
      briefingPending = data.pending;
      briefingIncomplete = data.partial;
      if (data.banks && data.bills !== undefined) {
        subtitle = t("admin.subtitle.accountant", {
          company: company.name,
          accounts: numbers.format(data.banks.length),
          bills: numbers.format(data.bills),
        });
      }
    } else {
      subtitle = t("admin.selectCompany");
    }
  } else if (activeView === "support") {
    if (data.tills && company) {
      metrics.push({
        id: "open-tills",
        label: t("admin.openTills"),
        answer: numbers.format(data.tills.openSessionsCount),
        comparison: t("admin.todayUtc"),
        tone: "neutral",
        action: drillAction(
          getAdminBriefingDrill("openTills", drillContext),
          t("admin.openTills"),
        ),
      });
      if (data.tills.salesByCurrency?.length) {
        metrics.push({
          id: "till-sales",
          label: t("admin.tillSales"),
          answer: data.tills.salesByCurrency
            .map(({ amount, currency }) =>
              formatMoney(amount, currency, intlLocale),
            )
            .join(" · "),
          comparison: t("admin.salesCompleted", {
            count: numbers.format(data.tills.todayOrderCount),
          }),
          tone: "neutral",
          action: drillAction(
            getAdminBriefingDrill("tillSales", drillContext),
            t("admin.tillSales"),
          ),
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
      subtitle = t("admin.subtitle.support", {
        company: company.name,
        openTills: numbers.format(data.tills.openSessionsCount),
        sales: numbers.format(data.tills.todayOrderCount),
      });
    } else if (!company) {
      subtitle = t("admin.subtitle.platformOnly");
    }
    if (data.pastDue !== undefined) {
      metrics.push({
        id: "past-due",
        label: t("admin.pastDue"),
        answer: numbers.format(data.pastDue),
        comparison: t("admin.platformScope"),
        tone: data.pastDue > 0 ? "negative" : "neutral",
        action: drillAction(
          getAdminBriefingDrill("pastDue", drillContext),
          t("admin.pastDue"),
        ),
      });
    }
    if (company) {
      briefingAction = action("pos-dashboard", t("admin.openTillsView"), {
        companyId: company.id,
      });
    }
  } else {
    const { acquisition, money } = data.businessData ?? {};
    const revenue = money?.kpis.revenueUsd.value;
    const prevRevenue = money?.kpis.revenueUsd.previous;
    const signups = acquisition?.kpis.signups.value;
    const prevSignups = acquisition?.kpis.signups.previous;
    const payingCustomers = money?.kpis.payingCustomers.value;
    const prevPayingCustomers = money?.kpis.payingCustomers.previous;
    const firstChats = acquisition?.kpis.firstChats.value;
    const prevFirstChats = acquisition?.kpis.firstChats.previous;

    if (typeof revenue === "number") {
      const comparison = formatComparison(
        t,
        revenue,
        prevRevenue,
        (value) => formatMoney(value, "USD", intlLocale),
        t("admin.todayUtc"),
      );
      metrics.push({
        id: "revenue",
        label: t("admin.revenue"),
        answer: formatMoney(revenue, "USD", intlLocale),
        comparison: comparison.text,
        tone: comparison.tone,
        action: drillAction(
          getAdminBriefingDrill("revenue", drillContext),
          t("admin.revenue"),
          businessFallback,
        ),
      });
    }
    if (typeof signups === "number") {
      const comparison = formatComparison(
        t,
        signups,
        prevSignups,
        (value) => numbers.format(value),
        t("admin.todayUtc"),
      );
      metrics.push({
        id: "signups",
        label: t("admin.signups"),
        answer: numbers.format(signups),
        comparison: comparison.text,
        tone: comparison.tone,
        action: drillAction(
          getAdminBriefingDrill("signups", drillContext),
          t("admin.signups"),
          businessFallback,
        ),
      });
    }
    if (typeof payingCustomers === "number") {
      const comparison = formatComparison(
        t,
        payingCustomers,
        prevPayingCustomers,
        (value) => numbers.format(value),
        t("admin.todayUtc"),
      );
      metrics.push({
        id: "paying-customers",
        label: t("admin.payingCustomers"),
        answer: numbers.format(payingCustomers),
        comparison: comparison.text,
        tone: comparison.tone,
        action: drillAction(
          getAdminBriefingDrill("payingCustomers", drillContext),
          t("admin.payingCustomers"),
          businessFallback,
        ),
      });
    }
    if (typeof firstChats === "number") {
      const comparison = formatComparison(
        t,
        firstChats,
        prevFirstChats,
        (value) => numbers.format(value),
        t("admin.todayUtc"),
      );
      metrics.push({
        id: "first-chats",
        label: t("admin.firstChatsLabel"),
        answer: numbers.format(firstChats),
        comparison: comparison.text,
        tone: comparison.tone,
        action: drillAction(
          getAdminBriefingDrill("firstChats", drillContext),
          t("admin.firstChatsLabel"),
          businessFallback,
        ),
      });
    }
    if (
      typeof revenue === "number" &&
      typeof signups === "number" &&
      typeof payingCustomers === "number"
    ) {
      subtitle =
        typeof prevRevenue === "number"
          ? t("admin.subtitle.businessCompare", {
              revenue: formatMoney(revenue, "USD", intlLocale),
              prevRevenue: formatMoney(prevRevenue, "USD", intlLocale),
              signups: numbers.format(signups),
            })
          : t("admin.subtitle.business", {
              revenue: formatMoney(revenue, "USD", intlLocale),
              signups: numbers.format(signups),
              payers: numbers.format(payingCustomers),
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
  const headlineState = resolveAdminHeadlineState({
    remaining,
    areaCount: queue.length,
    queuePending,
    queuePartial,
    noCompany,
    view: activeView,
  });
  const title =
    headlineState.kind === "question"
      ? t(`admin.question.${activeView}`)
      : headlineState.kind === "clear"
        ? t("admin.allClear")
        : headlineState.remaining === 1
          ? t("admin.needsOne", {
              count: numbers.format(headlineState.remaining),
            })
          : t("admin.needsMany", {
              count: numbers.format(headlineState.remaining),
            });

  const dayLabel = formatUtcDayLabel(data.day, locale);
  const updatedTime = formatUtcTime(data.updatedAt, locale);
  const scopeLabel =
    companyView && company
      ? company.name
      : company
        ? t("admin.platformAndCompany", { company: company.name })
        : t("admin.platformScope");
  const eyebrowParts = [
    dayLabel,
    scopeLabel,
    updatedTime ? t("briefingUpdated", { time: updatedTime }) : undefined,
  ].filter((part): part is string => Boolean(part));
  const eyebrow = eyebrowParts.join(" · ");

  const accountantEmptyActions: TodayAction[] =
    activeView === "accountant" &&
    company &&
    queue.length === 0 &&
    !queuePending &&
    !queuePartial
      ? [
          action("bank-statement-import", t("admin.importBankStatement"), {
            companyId: company.id,
          }),
          action("payment_bill_create_POST", t("admin.recordSupplierBill"), {
            companyId: company.id,
          }) ??
            action("payment-bill-list", t("admin.recordSupplierBill"), {
              companyId: company.id,
            }),
        ].filter((entry): entry is TodayAction => entry !== undefined)
      : [];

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

  const lensSwitcher = isPlatformAdmin ? (
    <Section
      ariaLabel={t("admin.lensLabel")}
      className="flex min-w-0 flex-wrap items-center gap-2"
    >
      <Span className="hidden text-xs text-muted-foreground sm:inline">
        {t("admin.lensLabel")}
      </Span>
      <Div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border bg-muted/40 p-1">
        {LENS_ORDER.map((lens) => {
          const isCurrent = activeView === lens;
          return (
            <Button
              key={lens}
              type="button"
              size="sm"
              variant="ghost"
              aria-pressed={isCurrent}
              onClick={() => selectLens(lens)}
              className={cn(
                "h-8 rounded-md px-2.5 text-xs font-medium",
                isCurrent
                  ? "bg-background text-foreground shadow-xs hover:bg-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t(`admin.lenses.${lens}`)}
            </Button>
          );
        })}
      </Div>
    </Section>
  ) : undefined;

  return (
    <Div className="flex min-w-0 flex-col gap-6">
      <TodayHeading
        eyebrow={eyebrow}
        question={title}
        detail={subtitle}
        aside={lensSwitcher}
      />
      <TodayPanel
        title={t(`admin.answer.${activeView}`)}
        detail={
          activeView === "all" ||
          activeView === "ceo" ||
          activeView === "support"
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
        {metrics.length > 0 && (
          <Div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => (
              <TodayBriefingTile key={metric.id} metric={metric} />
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
        {metrics.length === 0 &&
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
      {(!noCompany || activeView === "support") && (
        <Div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <TodayQueue
            t={t}
            items={queue}
            numbers={numbers}
            pending={queuePending}
            partial={queuePartial}
            selectedId={resolvedSelectedId}
            onSelect={queue.length > 0 ? setSelectedQueueId : undefined}
            onRetry={data.partial ? data.retryQueue : undefined}
            onAttentionCount={onAttentionCount}
            emptyHint={
              accountantEmptyActions.length > 0
                ? t("admin.accountantEmptyHint")
                : undefined
            }
            emptyActions={
              accountantEmptyActions.length > 0
                ? accountantEmptyActions
                : undefined
            }
          />
          <Div className="flex min-w-0 flex-col gap-5">
            {queue.length > 0 && (
              <TodayFocusPane
                t={t}
                items={queue}
                selectedId={resolvedSelectedId}
                numbers={numbers}
                onSelect={setSelectedQueueId}
              />
            )}
            <TodayDone
              t={t}
              outcomes={outcomes}
              pending={data.pending && companyView}
              empty={t(
                data.partial && companyView ? "doneUnavailable" : "doneEmpty",
              )}
            />
          </Div>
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

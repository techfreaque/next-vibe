import { CORTEX_LIST_ALIAS } from "next-vibe/agent/cortex/constants";
import { MEDIA_HISTORY_ALIAS } from "next-vibe/agent/media-studio/history/constants";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import operationsDefinition from "next-vibe/logger/operations-summary/definition";
import type { OperationsSummary } from "next-vibe/logger/operations-summary/summary";
import type { Platform } from "next-vibe/platforms/platforms";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";
import { TaskHealthFilter } from "next-vibe/tasks/cron/stats/enum";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { serializeNavigationData } from "next-vibe/unified-ui/hooks/use-url-nav-stack";

import { CreditTransactionType } from "@/credits/enum";
import type { CreditsHistoryGetResponseOutput } from "@/credits/history/definition";
import { NotificationTypeDB } from "@/notifications/enum";
import notificationsDefinition, {
  type NotificationsListGetResponseOutput,
} from "@/notifications/list/definition";
import { BillStatus } from "@/payment/enum";
import { POS_ORDER_LIST_ALIAS } from "@/pos/order/list/constants";
import { SubscriptionStatusAdminFilter } from "@/subscription/admin/enum";
import { SUBSCRIPTION_ADMIN_LIST_ALIAS } from "@/subscription/admin/list/constants";
import { USER_EXPORT_ALIAS } from "@/user/private/me/export/definition";
import { PayerFilter } from "@/users/list/enum";

import { permissionsRegistry } from "../../core/permissions/registry";
import type { AdminStartView } from "../admin-task-types";
import type { LibraryCatalogEntry } from "../library/schema";

export function getTodaySource(
  user: JwtPayloadType,
  platform: Platform,
  preview: boolean,
): "operations" | "account" | undefined {
  // A role preview changes catalog visibility, but API reads still use the
  // signed-in actor's session.
  if (preview || user.isPublic) {
    return undefined;
  }
  if (
    permissionsRegistry.validateEndpointAccess(
      operationsDefinition.GET,
      user,
      platform,
    ).allowed
  ) {
    return "operations";
  }
  return permissionsRegistry.validateEndpointAccess(
    notificationsDefinition.GET,
    user,
    platform,
  ).allowed
    ? "account"
    : undefined;
}

type OperationsFollowUp = Pick<
  OperationsSummary["attention"][number],
  "count" | "drill"
> & { label: "errorAlert" | "taskAlert" };

export function getOperationsQueue(summary: OperationsSummary): {
  items: OperationsFollowUp[];
  partial: boolean;
} {
  return {
    items: summary.attention.flatMap<OperationsFollowUp>((alert) => {
      const { count, drill, label } = alert;
      if (count === 0 || (label !== "errorAlert" && label !== "taskAlert")) {
        return [];
      }
      return [
        {
          label,
          count,
          drill: {
            ...drill,
            // The source's task-health alias is a metric. The cron report
            // supports a row-level view of the same enabled failing tasks.
            alias: label === "errorAlert" ? drill.alias : CRON_STATS_ALIAS,
            args: {
              ...drill.args,
              ...(label === "errorAlert"
                ? { group: "false" }
                : { health: TaskHealthFilter.FAILING }),
            },
          },
        },
      ];
    }),
    // The source's attentionAvailable flag also covers the fleet check. Its
    // unhealthy total includes disconnected peers, which has no exact drill.
    partial: ["errors", "tasks"].some((label) => {
      const metric = summary.kpis.find((entry) => entry.label === label);
      return !metric || metric.value === null;
    }),
  };
}

export function getAccountQueue(data: NotificationsListGetResponseOutput): {
  count: number;
  read: {
    id: string;
    type: (typeof NotificationTypeDB)[number] | undefined;
    createdAt: NotificationsListGetResponseOutput["notifications"][number]["createdAt"];
  }[];
} {
  return {
    count: data.unreadCount,
    read: data.notifications
      .filter(({ read }) => read)
      .slice(0, 3)
      .map(({ id, type, createdAt }) => ({
        id,
        type: NotificationTypeDB.find((value) => value === type),
        createdAt,
      })),
  };
}

export function getAccountUsage(
  transactions: CreditsHistoryGetResponseOutput["transactions"],
): { spent: number; top: [label: string, amount: number][] } {
  const usage = new Map<string, number>();
  for (const { typeKey, amount, detail } of transactions) {
    if (typeKey === CreditTransactionType.USAGE && amount < 0) {
      const label = detail || "";
      usage.set(label, (usage.get(label) ?? 0) - amount);
    }
  }
  const sorted = [...usage].toSorted((left, right) => right[1] - left[1]);
  return {
    spent: sorted.reduce((total, [, amount]) => total + amount, 0),
    top: sorted.slice(0, 3),
  };
}

export function getAccountTodayDestinations(
  entries: readonly LibraryCatalogEntry[],
): { entry: LibraryCatalogEntry; path?: string }[] {
  const self = entries.filter(({ scope }) => scope === "self");
  const find = (alias: string): LibraryCatalogEntry | undefined =>
    self.find(
      ({ route, aliases }) => route === alias || aliases?.includes(alias),
    );
  const links = [
    { entry: find(MEDIA_HISTORY_ALIAS) },
    { entry: find(USER_EXPORT_ALIAS) },
    { entry: find(CORTEX_LIST_ALIAS), path: "/memories" },
    {
      entry: self.find(
        ({ kind, recordOf }) => kind === "collection" && recordOf === "invoice",
      ),
    },
  ];
  return links.flatMap(({ entry, path }) => (entry ? [{ entry, path }] : []));
}

export type AdminHeadlineState =
  | { kind: "question" }
  | { kind: "clear" }
  | { kind: "attention"; remaining: number; areaCount: number };

export function resolveAdminHeadlineState({
  remaining,
  areaCount,
  queuePending,
  queuePartial,
  noCompany,
  view,
}: {
  remaining: number;
  areaCount: number;
  queuePending: boolean;
  queuePartial: boolean;
  noCompany: boolean;
  view: AdminStartView;
}): AdminHeadlineState {
  if (noCompany && view === "accountant") {
    return { kind: "question" };
  }
  if (remaining > 0) {
    return { kind: "attention", remaining, areaCount };
  }
  if (queuePending || queuePartial) {
    return { kind: "question" };
  }
  return { kind: "clear" };
}

export type AccountHeadlineState =
  | { kind: "question" }
  | { kind: "available"; count: number };

export function resolveAccountHeadlineState({
  totalCredits,
}: {
  totalCredits: number | undefined;
}): AccountHeadlineState {
  if (typeof totalCredits === "number") {
    return { kind: "available", count: totalCredits };
  }
  return { kind: "question" };
}

export function shouldCollapseAccountQueues({
  queueCount,
  outcomesCount,
  pending,
  partial,
}: {
  queueCount: number;
  outcomesCount: number;
  pending: boolean;
  partial: boolean;
}): boolean {
  return !pending && !partial && queueCount === 0 && outcomesCount === 0;
}

export type PriorDelta =
  | { kind: "none" }
  | { kind: "flat"; previous: number }
  | {
      kind: "percent";
      direction: "up" | "down";
      percent: number;
      previous: number;
    }
  | { kind: "upFromZero"; previous: number };

export function computePriorDelta(
  current: number,
  previous: number | null | undefined,
): PriorDelta {
  if (previous === null || previous === undefined) {
    return { kind: "none" };
  }
  const diff = current - previous;
  if (diff === 0) {
    return { kind: "flat", previous };
  }
  if (previous > 0) {
    return {
      kind: "percent",
      direction: diff > 0 ? "up" : "down",
      percent: Math.round((Math.abs(diff) / previous) * 100),
      previous,
    };
  }
  return { kind: "upFromZero", previous };
}

export type AdminBriefingMetric =
  | "revenue"
  | "signups"
  | "payingCustomers"
  | "firstChats"
  | "bankAccounts"
  | "matchedBank"
  | "receivedBills"
  | "openTills"
  | "tillSales"
  | "pastDue";

export interface BriefingDrillTarget {
  alias: string;
  args?: Record<string, string>;
}

export function getAdminBriefingDrill(
  metric: AdminBriefingMetric,
  { day, companyId }: { day: string; companyId?: string },
): BriefingDrillTarget | undefined {
  switch (metric) {
    case "revenue":
      return {
        alias: "revenue-report",
        args: { range: AnalyticsRange.CUSTOM, from: day, to: day },
      };
    case "signups":
      return {
        alias: "users-list",
        args: { signupFrom: day, signupTo: day },
      };
    case "payingCustomers":
      return {
        alias: "users-list",
        args: { payer: PayerFilter.PAID, paidFrom: day, paidTo: day },
      };
    case "firstChats":
      return {
        alias: "funnel-report",
        args: { range: AnalyticsRange.CUSTOM, from: day, to: day },
      };
    case "bankAccounts":
      return companyId
        ? {
            alias: "bank-statement-lines",
            args: { companyId, status: "open" },
          }
        : undefined;
    case "matchedBank":
      return companyId
        ? {
            alias: "bank-statement-lines",
            args: { companyId, status: "matched" },
          }
        : undefined;
    case "receivedBills":
      return companyId
        ? {
            alias: "payment-bill-list",
            args: { companyId, status: BillStatus.RECEIVED },
          }
        : undefined;
    case "openTills":
      return companyId
        ? {
            alias: "pos-dashboard",
            args: { companyId },
          }
        : undefined;
    case "tillSales":
      return companyId
        ? {
            alias: POS_ORDER_LIST_ALIAS,
            args: { companyId },
          }
        : undefined;
    case "pastDue":
      return {
        alias: SUBSCRIPTION_ADMIN_LIST_ALIAS,
        args: serializeNavigationData({
          status: [SubscriptionStatusAdminFilter.PAST_DUE],
        }),
      };
  }
}

export function formatUtcTime(
  value: Date | string | undefined,
  locale: CountryLanguage,
): string | undefined {
  if (!value) {
    return undefined;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.valueOf())) {
    return undefined;
  }
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
  return `${time} UTC`;
}

export function formatUtcDayLabel(
  day: string,
  locale: CountryLanguage,
): string {
  const parsed = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(parsed.valueOf())) {
    return day;
  }
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

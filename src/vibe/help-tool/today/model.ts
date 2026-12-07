import { CORTEX_LIST_ALIAS } from "next-vibe/agent/cortex/constants";
import { MEDIA_HISTORY_ALIAS } from "next-vibe/agent/media-studio/history/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import operationsDefinition from "next-vibe/logger/operations-summary/definition";
import type { OperationsSummary } from "next-vibe/logger/operations-summary/summary";
import type { Platform } from "next-vibe/platforms/platforms";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";
import { TaskHealthFilter } from "next-vibe/tasks/cron/stats/enum";

import { CreditTransactionType } from "@/credits/enum";
import type { CreditsHistoryGetResponseOutput } from "@/credits/history/definition";
import { NotificationTypeDB } from "@/notifications/enum";
import notificationsDefinition, {
  type NotificationsListGetResponseOutput,
} from "@/notifications/list/definition";
import { USER_EXPORT_ALIAS } from "@/user/private/me/export/definition";

import { permissionsRegistry } from "../../core/permissions/registry";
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

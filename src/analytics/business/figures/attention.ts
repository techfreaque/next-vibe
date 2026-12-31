import type {
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import { ERROR_LOGS_ALIAS } from "next-vibe/logger/error-monitor/logs/constants";
import { REMOTE_CONNECTIONS_ALIAS } from "next-vibe/remote-connection/list/constants";
import { CRON_STATS_ALIAS } from "next-vibe/tasks/cron/stats/constants";
import { TaskHealthFilter } from "next-vibe/tasks/cron/stats/enum";

import { CREDIT_USAGE_REPORT_ALIAS } from "@/credits/analytics/usage/constants";
import { ABUSE_REPORT_ALIAS } from "@/leads/analytics/abuse/constants";
import { ACQUISITION_REPORT_ALIAS } from "@/leads/analytics/acquisition/constants";
import { LeadChannelFilter } from "@/leads/analytics/enum";
import { PayoutStatus } from "@/referral/enum";

import type { BusinessOverviewT } from "../overview/i18n";
import type { BusinessSections } from "./sections";

type Item = Extract<SenseResult, { kind: "status" }>["items"][number];

interface AttentionInput {
  sections: Partial<BusinessSections>;
  t: BusinessOverviewT;
  open: (tool: string, filters?: SenseLink["data"]) => SenseLink;
  write: Record<"count" | "money" | "share", (value: number) => string>;
}

const LOW_COVERAGE = 0.5;
const HIGH_UNKNOWN_SHARE = 0.2;

function item(
  key: string,
  state: Item["state"],
  label: string,
  link: SenseLink,
): Item {
  return { key, state, label, link };
}

/** What needs a person, the most urgent first. */
export function attentionItems({
  sections: { acquisition, referral, money, ops },
  t,
  open,
  write,
}: AttentionInput): Item[] {
  const items: Item[] = [];
  if (acquisition && acquisition.abuse.flaggedPrefixes > 0) {
    const { flaggedPrefixes, topPrefix, topPrefixLeads } = acquisition.abuse;
    items.push(
      item(
        "abuse",
        "critical",
        t("get.widget.alerts.abuse", {
          count: flaggedPrefixes,
          prefix: topPrefix ?? "",
          leads: write.count(topPrefixLeads),
        }),
        open(ABUSE_REPORT_ALIAS),
      ),
    );
  }
  if (ops && ops.unresolvedErrors > 0) {
    const numbers = {
      count: write.count(ops.unresolvedErrors),
      occurrences: write.count(ops.errorOccurrences.value),
    };
    items.push(
      item(
        "errors",
        "critical",
        ops.errorOccurrencesSince
          ? t("get.widget.alerts.errorsSince", {
              ...numbers,
              date: ops.errorOccurrencesSince,
            })
          : t("get.widget.alerts.errors", numbers),
        open(ERROR_LOGS_ALIAS),
      ),
    );
  }
  if (referral && referral.pendingPayouts.count > 0) {
    items.push(
      item(
        "payouts",
        "warning",
        t("get.widget.alerts.payouts", {
          count: referral.pendingPayouts.count,
          amount: write.money(referral.pendingPayouts.amountUsd),
        }),
        open("referral/admin/payouts/GET", { status: PayoutStatus.PENDING }),
      ),
    );
  }
  const billed = money?.kpis.creditSpendUsd.value ?? 0;
  const coverage =
    money && billed > 0 ? money.kpis.costedSpendUsd.value / billed : 1;
  if (coverage < LOW_COVERAGE) {
    items.push(
      item(
        "costCoverage",
        "warning",
        t("get.widget.alerts.costCoverage", {
          coverage: write.share(coverage),
        }),
        open(CREDIT_USAGE_REPORT_ALIAS, { includeInternal: false }),
      ),
    );
  }
  const unknown =
    acquisition?.topSources.find(
      ({ key }) => key === LeadChannelFilter.UNATTRIBUTED,
    )?.metrics.revenueUsd ?? 0;
  const collected = money?.kpis.revenueUsd.value ?? 0;
  if (collected > 0 && unknown / collected >= HIGH_UNKNOWN_SHARE) {
    items.push(
      item(
        "unattributed",
        "warning",
        t("get.widget.alerts.unattributed", {
          share: write.share(unknown / collected),
          amount: write.money(unknown),
        }),
        open(ACQUISITION_REPORT_ALIAS, {
          channelType: LeadChannelFilter.UNATTRIBUTED,
        }),
      ),
    );
  }
  if (ops && ops.failingTasks > 0) {
    items.push(
      item(
        "tasks",
        "warning",
        t("get.widget.alerts.tasks", { count: ops.failingTasks }),
        open(CRON_STATS_ALIAS, { health: TaskHealthFilter.ATTENTION }),
      ),
    );
  }
  if (ops && ops.unhealthyConnections > 0) {
    items.push(
      item(
        "connections",
        "warning",
        t("get.widget.alerts.connections", {
          count: ops.unhealthyConnections,
        }),
        open(REMOTE_CONNECTIONS_ALIAS),
      ),
    );
  }
  return items.length > 0
    ? items
    : [{ key: "none", state: "ok", label: t("get.widget.alerts.none") }];
}

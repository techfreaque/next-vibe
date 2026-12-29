import "server-only";

import { and, eq, min, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { loadFleetHealth } from "next-vibe/remote-connection/health-summary";
import {
  type AnalyticsWindow,
  recordedWindow,
} from "next-vibe/unified-ui/analytics/window";
import {
  inPreviousWindowSql,
  inWindowSql,
} from "next-vibe/unified-ui/analytics/window-sql";

import { companies } from "@/companies/db";
import { getCreditTotals } from "@/credits/analytics/totals";
import { MessageChannel } from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";
import {
  messageBounced,
  messageSent,
} from "@/messenger/messages/stats/repository";
import { centsToUsd } from "@/referral/analytics/overview";
import { queryPayoutStates } from "@/referral/analytics/queries";
import { PayoutStatus } from "@/referral/enum";
import { effectiveSubscriptionStatus } from "@/subscription/admin/effective-status";
import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

import type { PlatformSummaryInput, PlatformSummaryOutput } from "./definition";

type Summary = PlatformSummaryOutput["summary"];
type WorkspaceSection = Extract<
  PlatformSummaryInput["section"],
  | "credits"
  | "subscriptions"
  | "referral"
  | "messenger"
  | "instances"
  | "companies"
>;

export function isWorkspaceSection(
  section: NonNullable<PlatformSummaryInput["section"]>,
): section is WorkspaceSection {
  return (
    section === "credits" ||
    section === "subscriptions" ||
    section === "referral" ||
    section === "messenger" ||
    section === "instances" ||
    section === "companies"
  );
}

function metric(
  label: Summary["kpis"][number]["label"],
  value: number | undefined,
  alias: string,
  previous?: number,
): Summary["kpis"][number] {
  return {
    label,
    value: value ?? null,
    previous,
    format: "number",
    drill: { alias },
  };
}

async function emailCounts(condition: SQL): Promise<
  | {
      sent: number;
      bounced: number;
      failed: number;
    }
  | undefined
> {
  const [row] = await db
    .select({
      sent: sql<number>`count(*) filter (where ${messageSent})::int`,
      bounced: sql<number>`count(*) filter (where ${messageBounced})::int`,
      failed: sql<number>`count(*) filter (where ${emails.status} = ${MessageStatus.FAILED})::int`,
    })
    .from(emails)
    .where(and(eq(emails.channel, MessageChannel.EMAIL), condition));
  return row;
}

export async function getWorkspaceMetrics(
  section: WorkspaceSection,
  win: AnalyticsWindow,
): Promise<Pick<Summary, "kpis" | "attention" | "attentionAvailable">> {
  const base = { attention: [], attentionAvailable: false };
  switch (section) {
    case "credits": {
      const { purchased, used, unused } = await getCreditTotals(win);
      return {
        ...base,
        kpis: [
          metric(
            "platformSummary.creditsPurchased",
            purchased,
            "subscription-admin-purchases",
          ),
          metric("platformSummary.creditsUsed", used, "credit-usage-report"),
          metric(
            "platformSummary.creditsUnused",
            unused,
            "finance-credit-liabilities",
          ),
        ],
      };
    }
    case "subscriptions": {
      const effective = effectiveSubscriptionStatus(new Date());
      const [row] = await db
        .select({
          active: sql<number>`count(*) filter (where ${effective} = ${SubscriptionStatus.ACTIVE})::int`,
          renewals: sql<number>`count(*) filter (where ${subscriptions.status} = ${SubscriptionStatus.ACTIVE}
            AND NOT ${subscriptions.cancelAtPeriodEnd} AND ${subscriptions.cancelAt} IS NULL
            AND ${subscriptions.currentPeriodEnd} >= now()
            AND ${subscriptions.currentPeriodEnd} < now() + interval '7 days')::int`,
          pastDue: sql<number>`count(*) filter (where ${effective} = ${SubscriptionStatus.PAST_DUE})::int`,
        })
        .from(subscriptions);
      return {
        ...base,
        kpis: [
          metric(
            "platformSummary.activeSubscriptions",
            row?.active,
            "subscription-admin-list",
          ),
          metric(
            "platformSummary.renewalsSoon",
            row?.renewals,
            "subscription-admin-list",
          ),
          metric(
            "platformSummary.pastDueSubscriptions",
            row?.pastDue,
            "subscription-admin-list",
          ),
        ],
      };
    }
    case "referral": {
      const states = await queryPayoutStates({});
      const pending = states.find(
        ({ status }) => status === PayoutStatus.PENDING,
      );
      const count = pending?.count ?? 0;
      const alias = "referral_admin_payouts_GET";
      return {
        kpis: [
          metric("platformSummary.pendingPayouts", count, alias),
          {
            label: "platformSummary.pendingPayoutValue",
            value: centsToUsd(pending?.amountCents ?? 0),
            format: "money",
            currency: "USD",
            drill: { alias },
          },
        ],
        attention: count
          ? [
              {
                label: "platformSummary.reviewPayouts",
                count: count,
                severity: "info",
                drill: { alias },
              },
            ]
          : [],
        attentionAvailable: true,
      };
    }
    case "messenger": {
      const [first] = await db
        .select({ at: min(emails.createdAt) })
        .from(emails)
        .where(eq(emails.channel, MessageChannel.EMAIL));
      const recorded = recordedWindow(win, first?.at ?? null);
      const [row, previous] = await Promise.all([
        emailCounts(inWindowSql(emails.createdAt, recorded)),
        recorded.previousFrom
          ? emailCounts(inPreviousWindowSql(emails.createdAt, recorded))
          : undefined,
      ]);
      return {
        ...base,
        kpis: [
          metric(
            "platformSummary.messagesSent",
            row?.sent,
            "email-stats",
            previous?.sent,
          ),
          metric(
            "platformSummary.messagesBounced",
            row?.bounced,
            "email-stats",
            previous?.bounced,
          ),
          metric(
            "platformSummary.messagesFailed",
            row?.failed,
            "email-stats",
            previous?.failed,
          ),
        ],
      };
    }
    case "instances": {
      const { connections } = await loadFleetHealth();
      const count = connections.filter(
        ({ health }) => health.status !== "healthy",
      ).length;
      const alias = "remote-connections";
      return {
        kpis: [
          metric("platformSummary.totalConnections", connections.length, alias),
        ],
        attention: count
          ? [
              {
                label: "get.widget.alerts.connections",
                count,
                severity: "danger",
                drill: { alias },
              },
            ]
          : [],
        attentionAvailable: true,
      };
    }
    default: {
      const _exhaustive: "companies" = section;
      const [row] = await db
        .select({
          active: sql<number>`count(*) filter (where ${companies.isActive})::int`,
          inactive: sql<number>`count(*) filter (where NOT ${companies.isActive})::int`,
        })
        .from(companies);
      return {
        ...base,
        kpis: [
          metric(
            "platformSummary.activeCompanies",
            row?.active,
            `${_exhaustive}-list`,
          ),
          metric(
            "platformSummary.inactiveCompanies",
            row?.inactive,
            `${_exhaustive}-list`,
          ),
        ],
      };
    }
  }
}

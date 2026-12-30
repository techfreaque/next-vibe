/**
 * Leads Dashboard Repository
 * Queries KPI counts, status breakdown, recent leads, and conversion metrics
 */

import "server-only";

import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { LeadStatus } from "next-vibe/identity/lead/enum";
import { isFirstVisitor } from "next-vibe/identity/lead/first-visitor";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import {
  type AnalyticsWindow,
  serializeWindow,
  toDayKey,
} from "next-vibe/unified-ui/analytics/window";

import {
  computeFlaggedSummary,
  DEFAULT_MIN_LEADS,
  flaggedTrend,
} from "../analytics/abuse/repository";
import {
  computeAcquisitionCore,
  resolveLeadWindow,
} from "../analytics/acquisition/repository";
import { AbuseGroupBy } from "../analytics/enum";
import type {
  LeadsDashboardRequestOutput,
  LeadsDashboardResponseOutput,
} from "./definition";
import { leadDashboardFigures, leadSnapshotRange } from "./figures";
import type { LeadsDashboardT } from "./i18n";
import { leadsDashboard } from "./layout";
import { summarizeLeads } from "./summary";

async function readLeadSnapshot(
  win: AnalyticsWindow,
): Promise<LeadsDashboardResponseOutput["last7Days"]> {
  const [core, abuse, flagged] = await Promise.all([
    computeAcquisitionCore(win, {}),
    computeFlaggedSummary(win, {}, AbuseGroupBy.IP_PREFIX, DEFAULT_MIN_LEADS),
    flaggedTrend(win, {}, AbuseGroupBy.IP_PREFIX, DEFAULT_MIN_LEADS),
  ]);
  const series = (key: string): number[] =>
    core.trend.series.find((entry) => entry.key === key)?.values ?? [];
  return {
    window: serializeWindow(win),
    humanLeads: core.kpis.humanLeads,
    botLeads: core.kpis.botLeads,
    signups: core.kpis.signups,
    payers: core.kpis.payers,
    flaggedNetworks: abuse.flaggedClusters,
    humanTrend: series("humanLeads"),
    signupTrend: series("signups"),
    botTrend: series("botLeads"),
    payerTrend: series("payers"),
    flaggedTrend:
      flagged.series.find((entry) => entry.key === "flagged")?.values ?? [],
  };
}

export class LeadsDashboardRepository {
  static async openDashboard(
    data: LeadsDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: LeadsDashboardT,
  ): Promise<ResponseType<LeadsDashboardResponseOutput>> {
    const report = await this.getDashboard(logger, t);
    if (!report.success) {
      return report;
    }
    const { last7Days, recentLeads } = report.data;
    const standardRange = leadSnapshotRange(last7Days);
    if (data.figures?.length) {
      let snapshot = last7Days;
      const { range } = data;
      if (
        range &&
        wantsFigure(
          data.figures,
          "humanLeads",
          "signups",
          "payers",
          "flaggedNetworks",
          "acquisitionAttention",
        ) &&
        (range.from.getTime() !== standardRange.from.getTime() ||
          range.to.getTime() !== standardRange.to.getTime())
      ) {
        try {
          snapshot = await readLeadSnapshot(
            await resolveLeadWindow({
              range: AnalyticsRange.CUSTOM,
              from: toDayKey(range.from),
              to: toDayKey(new Date(range.to.getTime() - 1)),
            }),
          );
        } catch (error) {
          logger.error(
            "Failed to read the lead dashboard period",
            error instanceof Error
              ? databaseFailureDiagnostics(error)
              : { errorType: typeof error },
          );
          return fail({
            message: t("get.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
      }
      return success({
        ...report.data,
        ...leadDashboardFigures(snapshot, recentLeads, t),
      });
    }
    const opened = await SenseDashboardRepository.open({
      shipped: leadsDashboard,
      title: t("get.title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      defaultRange: standardRange,
      editing: data.editing,
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  static async getDashboard(
    logger: EndpointLogger,
    t: LeadsDashboardT,
  ): Promise<ResponseType<LeadsDashboardResponseOutput>> {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      // Active leads: all statuses that are not terminal/inactive
      const activeStatuses = [
        LeadStatus.NEW,
        LeadStatus.PENDING,
        LeadStatus.CAMPAIGN_RUNNING,
        LeadStatus.WEBSITE_USER,
        LeadStatus.NEWSLETTER_SUBSCRIBER,
        LeadStatus.IN_CONTACT,
      ] as const;

      const notBot = and(eq(leads.isBot, false), isFirstVisitor);

      const [activeRow] = await db
        .select({ cnt: count() })
        .from(leads)
        .where(
          and(
            notBot,
            sql`${leads.status} = ANY(ARRAY[${sql.join(
              activeStatuses.map((s) => sql`${s}`),
              sql`, `,
            )}]::text[])`,
          ),
        );

      const activeLeadsCount = activeRow?.cnt ?? 0;

      // New leads created in the last 7 days
      const [newWeekRow] = await db
        .select({ cnt: count() })
        .from(leads)
        .where(and(notBot, gte(leads.createdAt, sevenDaysAgo)));

      const newThisWeekCount = newWeekRow?.cnt ?? 0;

      // Running campaigns: leads currently in campaign (CAMPAIGN_RUNNING status)
      const [campaignRow] = await db
        .select({ cnt: count() })
        .from(leads)
        .where(
          and(notBot, sql`${leads.status} = ${LeadStatus.CAMPAIGN_RUNNING}`),
        );

      const runningCampaignsCount = campaignRow?.cnt ?? 0;

      // Converted: leads with SIGNED_UP or SUBSCRIPTION_CONFIRMED status
      const convertedStatuses = [
        LeadStatus.SIGNED_UP,
        LeadStatus.SUBSCRIPTION_CONFIRMED,
      ] as const;

      const [convertedRow] = await db
        .select({ cnt: count() })
        .from(leads)
        .where(
          and(
            notBot,
            sql`${leads.status} = ANY(ARRAY[${sql.join(
              convertedStatuses.map((s) => sql`${s}`),
              sql`, `,
            )}]::text[])`,
          ),
        );

      const convertedCount = convertedRow?.cnt ?? 0;

      // Total leads count (excluding flagged crawler/bot leads)
      const [totalRow] = await db
        .select({ cnt: count() })
        .from(leads)
        .where(notBot);
      const totalLeadsCount = totalRow?.cnt ?? 0;

      // Conversion rate
      const conversionRate =
        totalLeadsCount > 0
          ? Math.round((convertedCount / totalLeadsCount) * 1000) / 10
          : 0;

      // Status breakdown: count per status
      const statusRows = await db
        .select({
          status: leads.status,
          cnt: count(),
        })
        .from(leads)
        .where(notBot)
        .groupBy(leads.status);

      const statusBreakdown: Record<string, number> = {};
      for (const row of statusRows) {
        statusBreakdown[row.status] = row.cnt;
      }

      // Recent leads: last 5 created with an email
      const recentLeadRows = await db
        .select({
          id: leads.id,
          businessName: leads.businessName,
          email: leads.email,
          status: leads.status,
          source: leads.source,
          createdAt: leads.createdAt,
        })
        .from(leads)
        // Anonymous visitors have no identity to show; list identified leads.
        .where(
          and(
            notBot,
            sql`(coalesce(trim(${leads.email}), '') <> '' or coalesce(trim(${leads.businessName}), '') <> '')`,
          ),
        )
        .orderBy(desc(leads.createdAt))
        .limit(5);

      const recentLeads = recentLeadRows.map((row) => ({
        id: row.id,
        businessName: row.businessName,
        email: row.email ?? "",
        status: row.status,
        source: row.source,
        createdAt: row.createdAt.toISOString(),
      }));

      const win = await resolveLeadWindow({
        range: AnalyticsRange.LAST_7_DAYS,
      });
      const dashboard: LeadsDashboardResponseOutput = {
        last7Days: await readLeadSnapshot(win),
        activeLeadsCount,
        newThisWeekCount,
        runningCampaignsCount,
        convertedCount,
        totalLeadsCount,
        conversionRate,
        statusBreakdown,
        recentLeads,
      };
      return success({
        ...dashboard,
        summary: summarizeLeads(dashboard, t("widget.unnamedLead")),
      });
    } catch (error) {
      logger.error(
        "Failed to load leads dashboard",
        error instanceof Error
          ? databaseFailureDiagnostics(error)
          : { errorType: typeof error },
      );
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

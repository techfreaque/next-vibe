import "server-only";

import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  isNotNull,
  isNull,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import {
  ChartType as SharedChartType,
  type HistoricalDataPointType,
} from "next-vibe/core/core-utils/stats-filtering.schema";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { ActivityType, UserAssociation } from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { emails } from "../db";
import {
  mapMessageStatusFilter,
  mapMessageTypeFilter,
  MessageStatus,
  MessageStatusFilter,
  MessageTypeFilter,
  RetryRange,
} from "../enum";
import type {
  EmailStatsByProvider,
  EmailStatsByRetryCount,
  EmailStatsByStatus,
  EmailStatsByTemplate,
  EmailStatsByType,
  EmailStatsByUserAssociation,
  EmailStatsGetRequestTypeOutput,
  EmailStatsGetResponseTypeOutput,
  EmailStatsGroupedStats,
  EmailStatsHistoricalData,
  EmailStatsRecentActivity,
  EmailStatsTopPerformingProvider,
  EmailStatsTopPerformingTemplate,
} from "./definition";
import { DateRangePreset, getDateRangeFromPreset, TimePeriod } from "./enum";
import type { StatsT } from "./i18n";
import { emailStatsDashboard } from "./layout";

/**
 * Email Stats Repository
 */
const messageClicked = sql`(${emails.clickedAt} IS NOT NULL OR ${emails.status} = ${MessageStatus.CLICKED})`;
const messageOpened = sql`(${emails.openedAt} IS NOT NULL OR ${emails.status} = ${MessageStatus.OPENED} OR ${messageClicked})`;
const messageDelivered = isNotNull(emails.deliveredAt);
export const messageBounced = sql`(${emails.bouncedAt} IS NOT NULL OR ${emails.status} = ${MessageStatus.BOUNCED})`;
export const messageSent = sql`(${emails.sentAt} IS NOT NULL OR ${emails.status} in (${MessageStatus.SENT}, ${MessageStatus.DELIVERED}) OR ${messageDelivered} OR ${messageOpened} OR ${messageBounced})`;

const deliveryCounts = {
  deliveredEmails: sql<number>`count(*) filter (where ${messageDelivered})::int`,
  unconfirmedEmails: sql<number>`count(*) filter (
    where ${messageSent} and not (${messageDelivered} or ${messageBounced}
      or ${emails.status} = ${MessageStatus.FAILED})
  )::int`,
};

function deliveryMetrics(counts: {
  sentEmails: number;
  deliveredEmails: number;
  unconfirmedEmails: number;
}): { deliveredEmails: number | null; deliveryRate: number | null } {
  const hasCompleteOutcomes =
    counts.sentEmails > 0 && counts.unconfirmedEmails === 0;
  return {
    deliveredEmails:
      counts.deliveredEmails > 0 || hasCompleteOutcomes
        ? counts.deliveredEmails
        : null,
    deliveryRate: hasCompleteOutcomes
      ? counts.deliveredEmails / counts.sentEmails
      : null,
  };
}

function measuredRate(numerator: number, denominator: number): number | null {
  return denominator > 0 ? numerator / denominator : null;
}

export class EmailStatsRepository {
  static async openDashboard(
    data: EmailStatsGetRequestTypeOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: StatsT,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmailStatsGetResponseTypeOutput>> {
    const preset = data.period ? sensePeriodRange(data.period) : null;
    const report = await this.getStats(
      preset
        ? {
            ...data,
            dateFrom: preset.from,
            dateTo: new Date(preset.to.getTime() - 1),
          }
        : data,
      logger,
      t,
    );
    if (!report.success) {
      return report;
    }
    const { from, to } = report.data.dataRange;
    const { SenseDashboardRepository } =
      await import("next-vibe/dataflow/dashboard/repository");
    const opened = await SenseDashboardRepository.open({
      shipped: emailStatsDashboard,
      title: t("get.title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      editing: data.editing,
      defaultRange: { from, to: new Date(to.getTime() + 1) },
      defaultSourceParams: {
        statsFrom: from.toISOString(),
        statsTo: to.toISOString(),
      },
      sourceParams: {
        statsView: true,
        timePeriod: data.timePeriod,
        compare: data.includeComparison,
        ...(data.status ? { status: data.status } : {}),
        ...(data.type ? { type: data.type } : {}),
        ...(data.search ? { search: data.search } : {}),
      },
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

  /**
   * Get comprehensive email statistics
   */
  static async getStats(
    data: EmailStatsGetRequestTypeOutput,
    logger: EndpointLogger,
    t: StatsT,
  ): Promise<ResponseType<Omit<EmailStatsGetResponseTypeOutput, "view">>> {
    logger.debug("Getting email stats", {
      timePeriod: data.timePeriod,
      dateRangePreset: data.dateRangePreset,
    });
    const timePeriod = data.timePeriod ?? TimePeriod.day;
    const dateRangePreset =
      data.dateRangePreset ?? DateRangePreset.last_30_days;
    const type = data.type ?? MessageTypeFilter.ANY;
    const status = data.status ?? MessageStatusFilter.ANY;
    const search = data.search;
    const dateFrom = data.dateFrom ? new Date(data.dateFrom) : undefined;
    const dateTo = data.dateTo ? new Date(data.dateTo) : undefined;

    try {
      // Build date range for filtering
      const dateRange =
        dateFrom && dateTo
          ? {
              from: dateFrom,
              to: dateTo,
            }
          : getDateRangeFromPreset(dateRangePreset);

      // Build comprehensive where conditions for filtering
      const whereConditions: (SQL | undefined)[] = [];

      // Date range filtering
      if (dateRange?.from) {
        whereConditions.push(gte(emails.createdAt, dateRange.from));
      }
      if (dateRange?.to) {
        whereConditions.push(lte(emails.createdAt, dateRange.to));
      }

      // Status filtering
      if (status && status !== MessageStatusFilter.ANY) {
        const mappedStatus = mapMessageStatusFilter(status);
        if (mappedStatus) {
          whereConditions.push(eq(emails.status, mappedStatus));
        }
      }

      // Type filtering
      if (type && type !== MessageTypeFilter.ANY) {
        const mappedType = mapMessageTypeFilter(type);
        if (mappedType) {
          whereConditions.push(eq(emails.type, mappedType));
        }
      }

      // Search filtering
      if (search) {
        whereConditions.push(
          or(
            ilike(emails.subject, `%${search}%`),
            ilike(emails.recipientEmail, `%${search}%`),
          ),
        );
      }

      const whereClause =
        whereConditions.length > 0 ? and(...whereConditions) : undefined;

      // Generate comprehensive email statistics
      const results = await Promise.all([
        EmailStatsRepository.generateCurrentPeriodStats(whereClause),
        EmailStatsRepository.generateHistoricalData(timePeriod, whereClause, t),
        EmailStatsRepository.generateGroupedStats(whereClause, t),
        EmailStatsRepository.generateRecentActivity(whereClause),
        EmailStatsRepository.generateTopPerformingTemplates(whereClause),
        EmailStatsRepository.generateTopPerformingProviders(whereClause),
      ]);

      const [
        currentPeriodStats,
        historicalData,
        groupedStats,
        recentActivity,
        topPerformingTemplates,
        topPerformingProviders,
      ] = results;

      const statsResponse: Omit<EmailStatsGetResponseTypeOutput, "view"> = {
        ...currentPeriodStats,
        historicalData,
        groupedStats,
        generatedAt: new Date(),
        dataRange: {
          from:
            dateRange?.from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          to: dateRange?.to || new Date(),
        },
        recentActivity,
        topPerformingTemplates,
        topPerformingProviders,
      };

      logger.debug("Email stats generated successfully", {
        totalEmails: statsResponse.totalEmails,
        sentEmails: statsResponse.sentEmails,
        deliveredEmails: statsResponse.deliveredEmails,
      });

      return success(statsResponse);
    } catch (error) {
      logger.error("Error generating email stats", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Generate current period statistics
   */
  private static async generateCurrentPeriodStats(
    whereClause: SQL | undefined,
  ): Promise<{
    totalEmails: number;
    sentEmails: number;
    deliveredEmails: number | null;
    openedEmails: number | null;
    clickedEmails: number | null;
    bouncedEmails: number;
    failedEmails: number;
    draftEmails: number;
    emailsWithUserId: number;
    emailsWithoutUserId: number;
    emailsWithLeadId: number;
    emailsWithoutLeadId: number;
    emailsWithErrors: number;
    emailsWithoutErrors: number;
    averageRetryCount: number;
    maxRetryCount: number;
    averageProcessingTime: number;
    averageDeliveryTime: number | null;
    deliveryRate: number | null;
    openRate: number | null;
    clickRate: number | null;
    bounceRate: number | null;
    failureRate: number | null;
    emailsByProvider: Record<string, number>;
    emailsByTemplate: Record<string, number>;
    emailsByStatus: Record<string, number>;
    emailsByType: Record<string, number>;
  }> {
    const [basicStats] = await db
      .select({
        totalEmails: sql<number>`count(*)::int`,
        sentEmails: sql<number>`coalesce(sum(case when ${messageSent} then 1 else 0 end), 0)::int`,
        ...deliveryCounts,
        bouncedEmails: sql<number>`coalesce(sum(case when ${messageBounced} then 1 else 0 end), 0)::int`,
        failedEmails: sql<number>`coalesce(sum(case when ${emails.status} = ${MessageStatus.FAILED} then 1 else 0 end), 0)::int`,
        draftEmails: sql<number>`coalesce(sum(case when ${emails.isDraft} = true then 1 else 0 end), 0)::int`,
        emailsWithUserId: sql<number>`coalesce(sum(case when ${emails.userId} is not null then 1 else 0 end), 0)::int`,
        emailsWithLeadId: sql<number>`coalesce(sum(case when ${emails.leadId} is not null then 1 else 0 end), 0)::int`,
        emailsWithErrors: sql<number>`coalesce(sum(case when ${emails.error} is not null then 1 else 0 end), 0)::int`,
        averageRetryCount: sql<number>`coalesce(avg(${emails.retryCount}::int), 0)::float`,
        maxRetryCount: sql<number>`coalesce(max(${emails.retryCount}::int), 0)::int`,
        averageProcessingTime: sql<number>`coalesce(avg(${emails.processingTimeMs}), 0)::float`,
        averageDeliveryTime: sql<
          number | null
        >`avg(${emails.deliveryTimeMs})::float`,
      })
      .from(emails)
      .where(whereClause);

    // Ensure all values are numbers (handle potential nulls)
    const safeBasicStats = {
      totalEmails: basicStats?.totalEmails ?? 0,
      sentEmails: basicStats?.sentEmails ?? 0,
      deliveredEmails: basicStats?.deliveredEmails ?? 0,
      bouncedEmails: basicStats?.bouncedEmails ?? 0,
      failedEmails: basicStats?.failedEmails ?? 0,
      draftEmails: basicStats?.draftEmails ?? 0,
      emailsWithUserId: basicStats?.emailsWithUserId ?? 0,
      emailsWithLeadId: basicStats?.emailsWithLeadId ?? 0,
      emailsWithErrors: basicStats?.emailsWithErrors ?? 0,
      averageRetryCount: basicStats?.averageRetryCount ?? 0,
      maxRetryCount: basicStats?.maxRetryCount ?? 0,
      averageProcessingTime: basicStats?.averageProcessingTime ?? 0,
      averageDeliveryTime: basicStats?.averageDeliveryTime ?? null,
    };

    // Get actual record-based stats from database
    const providerStatsResults = await db
      .select({
        provider: emails.accountId,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.accountId);

    const templateStatsResults = await db
      .select({
        templateName: emails.templateName,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.templateName);

    const statusStatsResults = await db
      .select({
        status: emails.status,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.status);

    const typeStatsResults = await db
      .select({
        type: emails.type,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.type);

    const emailsByProvider = Object.fromEntries(
      providerStatsResults.map((item) => [
        item.provider || "unknown",
        item.count,
      ]),
    );
    const emailsByTemplate = Object.fromEntries(
      templateStatsResults
        .filter((item) => item.templateName)
        .map((item) => [item.templateName!, item.count]),
    );
    const emailsByStatus = Object.fromEntries(
      statusStatsResults.map((item) => [item.status, item.count]),
    );
    const emailsByType = Object.fromEntries(
      typeStatsResults.map((item) => [item.type, item.count]),
    );

    return {
      ...safeBasicStats,
      ...deliveryMetrics({
        ...safeBasicStats,
        unconfirmedEmails: basicStats?.unconfirmedEmails ?? 0,
      }),
      openedEmails: null,
      clickedEmails: null,
      openRate: null,
      clickRate: null,
      bounceRate: measuredRate(
        safeBasicStats.bouncedEmails,
        safeBasicStats.sentEmails,
      ),
      failureRate: measuredRate(
        safeBasicStats.failedEmails,
        safeBasicStats.totalEmails,
      ),
      emailsByProvider,
      emailsByTemplate,
      emailsByStatus,
      emailsByType,
      // Add missing fields with default values
      emailsWithoutUserId:
        safeBasicStats.totalEmails - safeBasicStats.emailsWithUserId,
      emailsWithoutLeadId:
        safeBasicStats.totalEmails - safeBasicStats.emailsWithLeadId,
      emailsWithoutErrors:
        safeBasicStats.totalEmails - safeBasicStats.emailsWithErrors,
    };
  }

  /**
   * Helper function to transform historical results to chart data
   */
  private static transformToHistoricalData<K extends string>(
    results: Array<{ period: string } & Record<K, number | null>>,
    field: K,
  ): HistoricalDataPointType[] {
    return results.flatMap((item) => {
      const value = item[field];
      return value === null ? [] : [{ date: new Date(item.period), value }];
    });
  }

  /**
   * Get PostgreSQL date truncation period string for time period
   */
  private static getPostgresTimePeriod(
    period: (typeof TimePeriod)[keyof typeof TimePeriod],
  ): string {
    switch (period) {
      case TimePeriod.hour:
        return "hour";
      case TimePeriod.day:
        return "day";
      case TimePeriod.week:
        return "week";
      case TimePeriod.month:
        return "month";
      case TimePeriod.quarter:
        return "quarter";
      case TimePeriod.year:
        return "year";
      default:
        return "day";
    }
  }

  /**
   * Generate historical data for charts
   */
  private static async generateHistoricalData(
    timePeriodParam: (typeof TimePeriod)[keyof typeof TimePeriod],
    whereClause: SQL | undefined,
    t: StatsT,
  ): Promise<EmailStatsHistoricalData> {
    const timePeriod =
      EmailStatsRepository.getPostgresTimePeriod(timePeriodParam);

    // Get historical data for all metrics
    const historicalResults = await db
      .select({
        period: sql<string>`date_trunc('${sql.raw(timePeriod)}', ${emails.createdAt})::text`,
        totalEmails: sql<number>`count(*)::int`,
        sentEmails: sql<number>`count(*) filter (where ${messageSent})::int`,
        ...deliveryCounts,
        bouncedEmails: sql<number>`count(*) filter (where ${messageBounced})::int`,
        failedEmails: sql<number>`count(*) filter (where ${emails.status} = ${MessageStatus.FAILED})::int`,
        draftEmailsHistorical: sql<number>`count(*) filter (where ${emails.isDraft} = true)::int`,
        emailsWithErrors: sql<number>`count(*) filter (where ${emails.error} is not null)::int`,
        averageRetryCount: sql<number>`coalesce(avg(${emails.retryCount}::int), 0)::float`,
        averageProcessingTime: sql<number>`coalesce(avg(${emails.processingTimeMs}), 0)::float`,
        averageDeliveryTime: sql<
          number | null
        >`avg(${emails.deliveryTimeMs})::float`,
      })
      .from(emails)
      .where(whereClause)
      .groupBy(sql`date_trunc('${sql.raw(timePeriod)}', ${emails.createdAt})`)
      .orderBy(sql`date_trunc('${sql.raw(timePeriod)}', ${emails.createdAt})`);

    const deliveryHistory = historicalResults.map((item) => ({
      period: item.period,
      ...deliveryMetrics(item),
      bounceRate: measuredRate(item.bouncedEmails, item.sentEmails),
      failureRate: measuredRate(item.failedEmails, item.totalEmails),
    }));

    return {
      series: [
        {
          name: t("get.response.metrics.totalEmails"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "totalEmails",
          ),
          color: "#3b82f6",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.sentEmails"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "sentEmails",
          ),
          color: "#10b981",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.deliveredEmails"),
          data: EmailStatsRepository.transformToHistoricalData(
            deliveryHistory,
            "deliveredEmails",
          ),
          color: "#059669",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.bouncedEmails"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "bouncedEmails",
          ),
          color: "#dc2626",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.failedEmails"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "failedEmails",
          ),
          color: "#b91c1c",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.deliveryRate"),
          data: EmailStatsRepository.transformToHistoricalData(
            deliveryHistory,
            "deliveryRate",
          ),
          color: "#059669",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.bounceRate"),
          data: EmailStatsRepository.transformToHistoricalData(
            deliveryHistory,
            "bounceRate",
          ),
          color: "#dc2626",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.failureRate"),
          data: EmailStatsRepository.transformToHistoricalData(
            deliveryHistory,
            "failureRate",
          ),
          color: "#b91c1c",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.emails_with_errors"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "emailsWithErrors",
          ),
          color: "#ef4444",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.average_retry_count"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "averageRetryCount",
          ),
          color: "#f97316",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.average_processing_time"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "averageProcessingTime",
          ),
          color: "#f97316",
          type: SharedChartType.LINE,
        },
        {
          name: t("get.response.metrics.average_delivery_time"),
          data: EmailStatsRepository.transformToHistoricalData(
            historicalResults,
            "averageDeliveryTime",
          ),
          color: "#84cc16",
          type: SharedChartType.LINE,
        },
      ],
    };
  }

  /**
   * Generate grouped statistics
   */
  private static async generateGroupedStats(
    whereClause: SQL | undefined,
    t: StatsT,
  ): Promise<EmailStatsGroupedStats> {
    // Get total count for percentage calculations
    const [{ totalEmails }] = await db
      .select({ totalEmails: count() })
      .from(emails)
      .where(whereClause);

    // Get status distribution
    const statusStats = await db
      .select({
        status: emails.status,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.status);

    const byStatus: EmailStatsByStatus[] = statusStats.map((item) => ({
      status: item.status,
      count: item.count,
      percentage: totalEmails > 0 ? item.count / totalEmails : 0,
      historicalData: {
        name: item.status,
        data: [{ date: new Date().toISOString(), value: item.count }],
        color: "#3b82f6",
        type: SharedChartType.LINE,
      },
    }));

    // Get type distribution
    const typeStats = await db
      .select({
        type: emails.type,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.type);

    const byType: EmailStatsByType[] = typeStats.map((item) => ({
      type: item.type,
      count: item.count,
      percentage: totalEmails > 0 ? item.count / totalEmails : 0,
      historicalData: {
        name: item.type,
        data: [{ date: new Date().toISOString(), value: item.count }],
        color: "#10b981",
        type: SharedChartType.LINE,
      },
    }));

    // Get provider distribution
    const providerStats = await db
      .select({
        provider: emails.accountId,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.accountId);

    const byProvider: EmailStatsByProvider[] = providerStats.map((item) => ({
      provider: item.provider || "unknown",
      count: item.count,
      percentage: totalEmails > 0 ? item.count / totalEmails : 0,
      historicalData: {
        name: t("get.response.metrics.provider_historical"),
        data: [{ date: new Date().toISOString(), value: item.count }],
        color: "#8b5cf6",
        type: SharedChartType.LINE,
      },
    }));

    // Get template distribution
    const templateStats = await db
      .select({
        templateName: emails.templateName,
        count: count(),
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.templateName);

    const byTemplate: EmailStatsByTemplate[] = templateStats
      .filter((item) => item.templateName)
      .map((item) => ({
        template: item.templateName!,
        count: item.count,
      }));

    // Get retry count data based on actual retry counts
    const noRetriesCount = await db
      .select({ count: count() })
      .from(emails)
      .where(and(whereClause, eq(emails.retryCount, "0")));

    const withRetriesCount = await db
      .select({ count: count() })
      .from(emails)
      .where(and(whereClause, sql`${emails.retryCount}::int > 0`));

    const retryData = [
      {
        range: RetryRange.NO_RETRIES,
        count: noRetriesCount[0]?.count || 0,
        color: "#10b981",
        translationKey: t("get.response.retry.no_retries"),
      },
      {
        range: RetryRange.ONE_TO_TWO,
        count: withRetriesCount[0]?.count || 0,
        color: "#f59e0b",
        translationKey: t("get.response.retry.with_retries"),
      },
    ];

    const byRetryCount: EmailStatsByRetryCount[] = retryData.map(
      (item, index) => ({
        retryCount: index,
        count: item.count,
      }),
    );

    // Get user association stats
    const userAssociationStats = {
      withUser: await db
        .select({ count: count() })
        .from(emails)
        .where(and(whereClause, isNotNull(emails.userId)))
        .then((result) => result[0]?.count || 0),
      withLead: await db
        .select({ count: count() })
        .from(emails)
        .where(and(whereClause, isNotNull(emails.leadId)))
        .then((result) => result[0]?.count || 0),
      withBoth: await db
        .select({ count: count() })
        .from(emails)
        .where(
          and(whereClause, isNotNull(emails.userId), isNotNull(emails.leadId)),
        )
        .then((result) => result[0]?.count || 0),
      withNeither: await db
        .select({ count: count() })
        .from(emails)
        .where(and(whereClause, isNull(emails.userId), isNull(emails.leadId)))
        .then((result) => result[0]?.count || 0),
    };

    const associationData = [
      {
        type: UserAssociation.WITH_USER,
        count: userAssociationStats.withUser,
        color: "#3b82f6",
        translationKey: t("get.response.association.with_user"),
      },
      {
        type: UserAssociation.WITH_LEAD,
        count: userAssociationStats.withLead,
        color: "#10b981",
        translationKey: t("get.response.association.with_lead"),
      },
      {
        type: UserAssociation.WITH_BOTH,
        count: userAssociationStats.withBoth,
        color: "#8b5cf6",
        translationKey: t("get.response.association.with_both"),
      },
      {
        type: UserAssociation.STANDALONE,
        count: userAssociationStats.withNeither,
        color: "#6b7280",
        translationKey: t("get.response.association.with_neither"),
      },
    ];

    const byUserAssociation: EmailStatsByUserAssociation[] =
      associationData.map((item) => ({
        association: item.type,
        count: item.count,
      }));

    return {
      byStatus,
      byType,
      byProvider,
      byTemplate,
      byEngagement: [],
      byRetryCount,
      byUserAssociation,
    };
  }

  /**
   * Generate recent activity data
   */
  private static async generateRecentActivity(
    whereClause: SQL | undefined,
  ): Promise<EmailStatsRecentActivity[]> {
    const recentEmails = await db
      .select({
        id: emails.id,
        subject: emails.subject,
        recipientEmail: emails.recipientEmail,
        status: emails.status,
        createdAt: emails.createdAt,
        templateName: emails.templateName,
      })
      .from(emails)
      .where(whereClause)
      .orderBy(desc(emails.createdAt));

    return recentEmails.map((email) => {
      const activityType =
        email.status === MessageStatus.OPENED
          ? ActivityType.EMAIL_OPENED
          : email.status === MessageStatus.CLICKED
            ? ActivityType.EMAIL_CLICKED
            : ActivityType.EMAIL_SENT;

      return {
        id: email.id,
        action: activityType,
        timestamp: email.createdAt,
        details: email.subject || undefined,
      };
    });
  }

  /**
   * Generate top performing templates
   */
  private static async generateTopPerformingTemplates(
    whereClause: SQL | undefined,
  ): Promise<EmailStatsTopPerformingTemplate[]> {
    const templateStats = await db
      .select({
        templateName: emails.templateName,
        sentEmails: sql<number>`count(*) filter (where ${messageSent})::int`,
        ...deliveryCounts,
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.templateName)
      .orderBy(sql`count(*) filter (where ${messageSent}) DESC`);

    return templateStats
      .filter((item) => item.templateName)
      .map((item) =>
        EmailStatsRepository.deliverySummary(item, {
          template: item.templateName!,
        }),
      );
  }

  /**
   * Generate top performing providers
   */
  private static async generateTopPerformingProviders(
    whereClause: SQL | undefined,
  ): Promise<EmailStatsTopPerformingProvider[]> {
    const providerStats = await db
      .select({
        provider: emails.accountId,
        sentEmails: sql<number>`count(*) filter (where ${messageSent})::int`,
        ...deliveryCounts,
      })
      .from(emails)
      .where(whereClause)
      .groupBy(emails.accountId)
      .orderBy(sql`count(*) filter (where ${messageDelivered}) DESC`);

    return providerStats.map((item) =>
      EmailStatsRepository.deliverySummary(item, {
        provider: item.provider || "unknown",
      }),
    );
  }

  private static deliverySummary<
    T extends { template: string } | { provider: string },
  >(
    item: Parameters<typeof deliveryMetrics>[0],
    key: T,
  ): T & Omit<EmailStatsTopPerformingTemplate, "template"> {
    const delivery = deliveryMetrics(item);
    return {
      ...key,
      sent: item.sentEmails,
      delivered: delivery.deliveredEmails,
      opened: null,
      clicked: null,
      deliveryRate: delivery.deliveryRate,
      openRate: null,
      clickRate: null,
    };
  }
}

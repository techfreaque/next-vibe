import "server-only";

import { and, desc, eq, inArray, isNotNull, min, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import { emailCampaigns } from "next-vibe/identity/lead/db";
import {
  EmailCampaignStage,
  EmailCampaignStageFilter,
  EmailJourneyVariantFilterOptions,
} from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";

import { CampaignType } from "@/messenger/accounts/enum";
import { MessageStatus } from "@/messenger/messages/enum";

import { campaignBouncedAt } from "../emails/delivery-outcomes";
import { NEWSLETTER_BLAST_VARIANTS } from "../emails/services/scheduler";
import { journeyVariantFromFilter } from "../filter-map";
import { CAMPAIGN_QUEUE_ALIAS } from "../queue/constants";
import { CAMPAIGN_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { scopedTranslation } from "../stats/i18n";
import { leadLabel } from "../stats/labels";
import { CampaignStatsRepository } from "../stats/repository";
import type { CampaignFiguresResponseOutput } from "./definition";

type Latest = NonNullable<CampaignFiguresResponseOutput["latestNewsletter"]>;

export async function readLatestNewsletter(
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<Latest>> {
  const { t } = scopedTranslation.scopedT(locale);
  const started = min(emailCampaigns.sentAt);
  const editionId = sql<
    string | null
  >`${emailCampaigns.metadata}->>'newsletterEditionId'`;
  const eligible = and(
    eq(emailCampaigns.campaignType, CampaignType.NEWSLETTER),
    eq(emailCampaigns.stage, EmailCampaignStage.INITIAL),
    inArray(emailCampaigns.journeyVariant, NEWSLETTER_BLAST_VARIANTS),
    isNotNull(emailCampaigns.sentAt),
    ne(emailCampaigns.status, MessageStatus.FAILED),
  );
  const [issue] = await db
    .select({
      variant: emailCampaigns.journeyVariant,
      editionId,
      started,
      subject: sql<string>`min(${emailCampaigns.subject})`,
      sent: sql<number>`count(*)::int`,
      opened: sql<number>`count(${emailCampaigns.openedAt})::int`,
      clicked: sql<number>`count(${emailCampaigns.clickedAt})::int`,
      bounced: sql<number>`count(${campaignBouncedAt()})::int`,
    })
    .from(emailCampaigns)
    .where(eligible)
    .groupBy(emailCampaigns.journeyVariant, editionId)
    // An older issue retried later is still an older issue.
    .orderBy(
      desc(started),
      desc(emailCampaigns.journeyVariant),
      desc(editionId),
    )
    .limit(1);

  const columns = [
    textColumn("issue", t("figures.newsletterIssue")),
    textColumn("date", t("figures.newsletterDate")),
    numberColumn("sent", t("widget.series.sent")),
    numberColumn("opened", t("widget.series.opened")),
    numberColumn("clicked", t("widget.series.clicked")),
    numberColumn("bounced", t("widget.series.bounced")),
  ];
  if (issue?.started && issue.editionId) {
    return success({
      kind: "groups",
      columns,
      rows: [
        {
          key: issue.editionId,
          cells: {
            issue: issue.subject,
            date: formatDate(issue.started, locale),
            sent: issue.sent,
            opened: issue.opened,
            clicked: issue.clicked,
            bounced: issue.bounced,
          },
          link: {
            tool: CAMPAIGN_QUEUE_ALIAS,
            data: { newsletterEditionId: issue.editionId },
            label: t("figures.newsletterDetails"),
          },
        },
      ],
      filteredTotal: 1,
      nextCursor: null,
    });
  }

  const journeyVariant =
    issue &&
    EmailJourneyVariantFilterOptions.find(
      ({ value }) => journeyVariantFromFilter(value) === issue.variant,
    )?.value;

  if (!issue?.started || !journeyVariant) {
    return success({
      kind: "groups",
      columns,
      rows: [],
      filteredTotal: 0,
      nextCursor: null,
      note: t("figures.noNewsletter"),
    });
  }

  const filters = {
    journeyVariant,
    stage: EmailCampaignStageFilter.INITIAL,
    range: AnalyticsRange.ALL_TIME,
  };
  const report = await CampaignStatsRepository.getStats(
    statsDefinition.GET.requestSchema.parse(filters),
    logger,
    t,
  );
  if (!report.success) {
    return report;
  }

  const { opened, clicked } = report.data.totals;
  const { sent, bounced } = report.data.kpis;
  return success({
    kind: "groups",
    columns,
    rows: [
      {
        key: issue.variant,
        cells: {
          issue: leadLabel(issue.variant, locale),
          date: formatDate(issue.started, locale),
          sent: sent.value,
          opened,
          clicked,
          bounced: bounced.value,
        },
        link: {
          tool: CAMPAIGN_STATS_ALIAS,
          data: filters,
          label: t("figures.newsletterDetails"),
        },
      },
    ],
    filteredTotal: 1,
    nextCursor: null,
  });
}

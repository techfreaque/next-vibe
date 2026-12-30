import "server-only";

import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { db } from "next-vibe/database";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";

import { scopedTranslation } from "@/leads/campaigns/stats/i18n";

import { newsletterCampaigns, newsletterEvents } from "../db";

export async function readCompanyNewsletter(
  companyId: string,
  locale: CountryLanguage,
): Promise<Extract<SenseResult, { kind: "groups" }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [issue] = await db
    .select({
      id: newsletterCampaigns.id,
      subject: newsletterCampaigns.subject,
      sentAt: newsletterCampaigns.sentAt,
      sent: newsletterCampaigns.recipientCount,
      opened: newsletterCampaigns.openCount,
      clicked: newsletterCampaigns.clickCount,
      bounced: sql<number>`(
      select count(distinct ${newsletterEvents.subscriptionId})::int
      from ${newsletterEvents}
      where ${newsletterEvents.campaignId} = ${newsletterCampaigns.id}
        and ${newsletterEvents.eventType} = 'bounce'
    )`,
    })
    .from(newsletterCampaigns)
    .where(
      and(
        eq(newsletterCampaigns.companyId, companyId),
        isNotNull(newsletterCampaigns.sentAt),
      ),
    )
    .orderBy(desc(newsletterCampaigns.sentAt), desc(newsletterCampaigns.id))
    .limit(1);

  const rows = issue?.sentAt
    ? [
        {
          key: issue.id,
          cells: {
            issue: issue.subject,
            date: formatDate(issue.sentAt, locale),
            sent: Number(issue.sent ?? 0),
            opened: Number(issue.opened ?? 0),
            clicked: Number(issue.clicked ?? 0),
            bounced: issue.bounced,
          },
        },
      ]
    : [];
  return {
    kind: "groups",
    columns: [
      textColumn("issue", t("figures.newsletterIssue")),
      textColumn("date", t("figures.newsletterDate")),
      numberColumn("sent", t("widget.series.sent")),
      numberColumn("opened", t("widget.series.opened")),
      numberColumn("clicked", t("widget.series.clicked")),
      numberColumn("bounced", t("widget.series.bounced")),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    note: rows.length ? undefined : t("figures.noNewsletter"),
  };
}

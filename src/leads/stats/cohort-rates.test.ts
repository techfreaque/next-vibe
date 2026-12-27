import { randomUUID } from "node:crypto";

import { and, eq, inArray } from "drizzle-orm";
import { TimePeriod } from "next-vibe/core/core-utils/stats-filtering.schema";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { emailCampaigns, leads } from "next-vibe/identity/lead/db";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { expect, test } from "vitest";

import { MessageStatus } from "@/messenger/messages/enum";

import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import { LeadStatsRepository } from "./repository";

test("historical rates follow the lead and message cohorts across calendar days", async () => {
  const id = randomUUID();
  const otherId = randomUUID();
  const entered = new Date("2002-05-01T10:00:00Z");
  const converted = new Date("2002-05-02T10:00:00Z");
  await db.delete(leads).where(and(eq(leads.createdAt, entered), eq(leads.businessName, "Cohort test fixture")));
  await db.insert(leads).values([id, otherId].map((leadId): typeof leads.$inferInsert => ({
    id: leadId,
    businessName: "Cohort test fixture",
    country: "US",
    language: "en",
    source: LeadSource.WEBSITE,
    status: leadId === id ? LeadStatus.SIGNED_UP : LeadStatus.NEW,
    currentCampaignStage: EmailCampaignStage.INITIAL,
    createdAt: entered,
    convertedAt: leadId === id ? converted : null,
    signedUpAt: leadId === id ? converted : null,
    lastEngagementAt: leadId === id ? converted : null,
    emailsSent: 1,
    emailsOpened: leadId === id ? 10 : 0,
  })));
  try {
    await db.insert(emailCampaigns).values([id, otherId].map((leadId) => ({
      leadId,
      stage: EmailCampaignStage.INITIAL,
      journeyVariant: EmailJourneyVariant.UNCENSORED_CONVERT,
      subject: "Cohort test fixture",
      templateName: "cohort-test",
      scheduledAt: entered,
      sentAt: entered,
      status: MessageStatus.SENT,
      openedAt: leadId === id ? converted : null,
    })));
    const input = definitions.GET.requestSchema.parse({
      dateFrom: new Date("2002-05-01T00:00:00Z"),
      dateTo: new Date("2002-05-03T00:00:00Z"),
      timePeriod: TimePeriod.DAY,
    });
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const result = await LeadStatsRepository.getLeadsStats(
      input, t, createEndpointLogger(false, defaultLocale),
    );
    if (!result.success) {
      return expect.unreachable(result.message);
    }
    const { historicalData, topPerformingCampaigns } = result.data;
    const day = "2002-05-01T00:00:00.000Z";
    expect(historicalData.openRate.data.find(({ x }) => x === day)?.y).toBe(0.5);
    expect(historicalData.conversionRate.data.find(({ x }) => x === day)?.y).toBe(0.5);
    expect(historicalData.signupRate.data.find(({ x }) => x === day)?.y).toBe(0.5);
    expect(topPerformingCampaigns.find(({ campaignId }) => campaignId === EmailCampaignStage.INITIAL)?.openRate).toBe(0.5);
  } finally {
    await db.delete(leads).where(inArray(leads.id, [id, otherId]));
  }
}, 60_000);

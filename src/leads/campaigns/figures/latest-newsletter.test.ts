import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { emailCampaigns, leads } from "next-vibe/identity/lead/db";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { expect, it } from "vitest";

import { CampaignType } from "@/messenger/accounts/enum";
import { MessageStatus } from "@/messenger/messages/enum";

import { readLatestNewsletter } from "./latest-newsletter";

it("shows the most recently issued newsletter even when an older issue was retried later", async () => {
  const id = crypto.randomUUID();
  await db.insert(leads).values({
    id,
    email: `${id}@example.invalid`,
    country: "DE",
    language: "de",
    status: LeadStatus.NEW,
    source: LeadSource.WEBSITE,
    businessName: "Newsletter report test",
  });

  try {
    const now = Date.now();
    const day = 86_400_000;
    const may = EmailJourneyVariant.NEWSLETTER_MAY_2026;
    const november = EmailJourneyVariant.NEWSLETTER_NOV_2026;
    const rows = [
      { variant: may, date: new Date(now - 3 * day), opened: false },
      { variant: november, date: new Date(now - 2 * day), opened: true },
      { variant: may, date: new Date(now - day), opened: true },
    ];
    await db.insert(emailCampaigns).values(
      rows.map(({ variant, date, opened }) => ({
        leadId: id,
        campaignType: CampaignType.NEWSLETTER,
        stage: EmailCampaignStage.INITIAL,
        journeyVariant: variant,
        subject: "Newsletter report test",
        templateName: "newsletter-report-test",
        status: MessageStatus.SENT,
        scheduledAt: date,
        sentAt: date,
        openedAt: opened ? date : null,
      })),
    );

    const result = await readLatestNewsletter("de-DE", createEndpointLogger(false, "de-DE"));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rows).toHaveLength(1);
      expect(result.data.rows[0]).toMatchObject({
        key: november,
        cells: { sent: 1, opened: 1, clicked: 0 },
      });
    }
  } finally {
    await db.delete(leads).where(eq(leads.id, id));
  }
});

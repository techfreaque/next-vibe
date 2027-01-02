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

import { emails } from "@/messenger/messages/db";
import { MessageType } from "@/messenger/messages/enum";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import { campaignUnsubscribedAt } from "../emails/delivery-outcomes";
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
    const inserted = await db
      .insert(emailCampaigns)
      .values(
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
      )
      .returning({ id: emailCampaigns.id, sentAt: emailCampaigns.sentAt });
    // The delivery report sync writes a bounce to the ledger only.
    const november1 = inserted[1];
    await db.insert(emails).values({
      subject: "Newsletter report test",
      recipientEmail: `${id}@example.invalid`,
      senderEmail: "sender@example.invalid",
      type: MessageType.MARKETING,
      status: MessageStatus.BOUNCED,
      leadId: id,
      bouncedAt: new Date(),
      metadata: { campaignId: november1?.id },
    });
    await db.insert(newsletterSubscriptions).values({
      email: `${id}@example.invalid`,
      status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
      unsubscribedDate: new Date(),
    });
    // The unsubscribe belongs to the last mail before it: the third one.
    const unsubscribed = await db
      .select({
        id: emailCampaigns.id,
        at: campaignUnsubscribedAt().mapWith(emailCampaigns.sentAt),
      })
      .from(emailCampaigns)
      .where(eq(emailCampaigns.leadId, id));
    expect(unsubscribed.filter(({ at }) => at)).toHaveLength(0);
    await db.insert(emails).values({
      subject: "Newsletter report test",
      recipientEmail: `${id}@example.invalid`,
      senderEmail: "sender@example.invalid",
      type: MessageType.MARKETING,
      status: MessageStatus.SENT,
      leadId: id,
      metadata: { campaignId: inserted[2]?.id },
    });
    const attributed = await db
      .select({
        id: emailCampaigns.id,
        at: campaignUnsubscribedAt().mapWith(emailCampaigns.sentAt),
      })
      .from(emailCampaigns)
      .where(eq(emailCampaigns.leadId, id));
    expect(attributed.filter(({ at }) => at).map((row) => row.id)).toEqual([
      inserted[2]?.id,
    ]);

    const result = await readLatestNewsletter("de-DE", createEndpointLogger(false, "de-DE"));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rows).toHaveLength(1);
      expect(result.data.rows[0]).toMatchObject({
        key: november,
        cells: { sent: 1, opened: 1, clicked: 0, bounced: 1 },
      });
    }
  } finally {
    await db.delete(emails).where(eq(emails.leadId, id));
    await db
      .delete(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.email, `${id}@example.invalid`));
    await db.delete(leads).where(eq(leads.id, id));
  }
});

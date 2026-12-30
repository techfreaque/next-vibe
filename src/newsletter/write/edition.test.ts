import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { emailCampaigns, emailSendLog, leads } from "next-vibe/identity/lead/db";
import { EmailCampaignStage, EmailJourneyVariant, LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, it } from "vitest";

import { readLatestNewsletter } from "@/leads/campaigns/figures/latest-newsletter";
import { scopedTranslation as queueTranslation } from "@/leads/campaigns/queue/i18n";
import { CampaignQueueRepository } from "@/leads/campaigns/queue/repository";
import { campaignSchedulerService } from "@/leads/campaigns/emails/services/scheduler";
import { MessageStatus } from "@/messenger/messages/enum";
import { newsletterCampaigns, newsletterSubscriptions } from "@/newsletter/db";

import { listNewsletterRecipients } from "../recipients/repository";
import { prepareNewsletterEdition } from "./edition";
import type { NewsletterTestInput } from "./definition";

it("queues the chosen language once and gives each edition its own figures and send claim", async () => {
  const locale = "sk-SK";
  const logger = createEndpointLogger(false, locale);
  const editionId = crypto.randomUUID();
  const rejectedId = crypto.randomUUID();
  const leadId = crypto.randomUUID();
  const email = `${leadId}@example.invalid`;
  const message = { subject: "December at the shop", body: "We're open on Saturday." };

  await db.insert(leads).values({
    id: leadId, email, country: "SK", language: "sk",
    status: LeadStatus.NEWSLETTER_SUBSCRIBER,
    source: LeadSource.WEBSITE,
    businessName: "Newsletter test",
  });
  await db.insert(newsletterSubscriptions).values({
    email, leadId, confirmedAt: new Date(), marketingConsent: true,
  });

  try {
    const listing = await listNewsletterRecipients({ search: "", language: "sk", paginationInfo: { page: 1, limit: 10 } }, await resolveTestAdminUser(), locale, logger);
    const audience = listing.success ? listing.data : undefined;
    expect(audience?.byLanguage).toContainEqual({ language: "sk", count: audience?.audience });
    const recipientCount = audience?.audience ?? 0;
    expect(recipientCount).toBeGreaterThan(0);
    const confirmation: NonNullable<NewsletterTestInput["confirmation"]> = {
      editionId, language: "sk", emails: [email], recipientCount: 1,
    };

    const rejected = await prepareNewsletterEdition(message, {
      ...confirmation, editionId: rejectedId, recipientCount: recipientCount + 1,
    }, locale, logger);
    expect(rejected.success).toBe(false);
    expect(await db.select().from(newsletterCampaigns).where(eq(newsletterCampaigns.id, rejectedId))).toHaveLength(0);

    const receipt = await prepareNewsletterEdition(message, confirmation, locale, logger);
    const repeated = await prepareNewsletterEdition(message, confirmation, locale, logger);
    expect(receipt.success).toBe(true);
    expect(repeated).toEqual(receipt);

    const scope = sql`${emailCampaigns.metadata}->>'newsletterEditionId' = ${editionId}`;
    const rows = await db.select().from(emailCampaigns).where(scope);
    expect(rows).toHaveLength(1);
    const row = rows.find(({ leadId: id }) => id === leadId);
    expect(row?.metadata.newsletterRecipient).toBe(email);
    expect(row?.status).toBe(MessageStatus.PENDING);
    const queue = await CampaignQueueRepository.getQueue(
      { page: 1, limit: 20, newsletterEditionId: editionId },
      logger,
      queueTranslation.scopedT(locale).t,
    );
    expect(queue.success && queue.data.items).toMatchObject([
      { leadId, matchedSubject: message.subject },
    ]);

    const base = {
      journeyVariant: EmailJourneyVariant.NEWSLETTER_NOV_2026,
      stage: EmailCampaignStage.INITIAL,
      email,
      campaignId: row?.id ?? null,
      leadId,
      locale,
    } satisfies Parameters<typeof campaignSchedulerService.claimSend>[0];
    expect(await campaignSchedulerService.claimSend(base, logger)).toBe("claimed");
    const scoped = { ...base, journeyVariant: `${base.journeyVariant}:${editionId}` };
    expect(await campaignSchedulerService.claimSend(scoped, logger)).toBe("claimed");
    expect(await campaignSchedulerService.claimSend(scoped, logger)).toBe("in_flight");

    const at = new Date();
    await db.update(emailCampaigns).set({
      status: MessageStatus.SENT, sentAt: at, openedAt: at,
    }).where(eq(emailCampaigns.id, row?.id ?? editionId));
    const figure = await readLatestNewsletter(locale, logger);
    expect(figure.success && figure.data.rows[0]).toMatchObject({
      key: editionId, cells: { issue: message.subject, sent: 1, opened: 1, clicked: 0 },
    });
  } finally {
    await db.delete(emailSendLog).where(eq(emailSendLog.leadId, leadId));
    await db.delete(emailCampaigns).where(sql`${emailCampaigns.metadata}->>'newsletterEditionId' = ${editionId}`);
    await db.delete(newsletterCampaigns).where(eq(newsletterCampaigns.id, editionId));
    await db.delete(newsletterSubscriptions).where(eq(newsletterSubscriptions.email, email));
    await db.delete(leads).where(eq(leads.id, leadId));
  }
});

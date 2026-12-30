import { and, eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect, it } from "vitest";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { campaignSchedulerService, normalizeEmail } from "@/leads/campaigns/emails/services/scheduler";

import { newsletterCampaigns, newsletterSubscriptions, platformNewsletterSubscription } from "../db";
import { readCompanyNewsletter } from "../overview/results";
import { NewsletterUnsubscribeRepository } from "../unsubscribe/repository";
import { NewsletterWriteRepository } from "../write/repository";
import { listNewsletterRecipients, saveReaderPreference } from "./repository";

it("keeps a company sender, readers, opt-outs and results separate from other companies and the platform", async () => {
  const { rows } = await db.execute<{ name: string }>(
    sql`select current_database() as name`,
  );
  expect(rows[0]?.name).toMatch(/^vibe_(?:test_[0-9a-f]{32}|run_[0-9a-f]{16})$/);
  // Exercise the post-contract case only in this suite's disposable database.
  await db.execute(
    sql`alter table newsletter_subscriptions drop constraint if exists newsletter_subscriptions_email_unique`,
  );

  const logger = createEndpointLogger(false, defaultLocale);
  const admin = await resolveTestAdminUser();
  const shop = { id: crypto.randomUUID(), name: "Bookshop", email: "books@example.test" };
  const cafe = { id: crypto.randomUUID(), name: "Cafe", email: "cafe@example.test" };
  const companyIds = [shop.id, cafe.id];
  const commonReader = `${shop.id}@example.test`;
  const cafeReader = `${cafe.id}@example.test`;
  const platformRow = and(platformNewsletterSubscription, eq(newsletterSubscriptions.email, commonReader));
  try {
    await db.insert(companies).values([shop, cafe].map((company) => ({
      ...company, type: CompanyType.B2B, ownerUserId: admin.id,
    })));
    await db.insert(companyMembers).values({
      companyId: shop.id, userId: admin.id, role: CompanyMemberRole.OWNER,
    });
    await db.insert(newsletterSubscriptions).values([
      { email: commonReader, confirmedAt: new Date() },
      { companyId: cafe.id, email: commonReader, confirmedAt: new Date() },
      { companyId: cafe.id, email: cafeReader, confirmedAt: new Date() },
    ]);
    const input = { companyId: shop.id, email: commonReader.toUpperCase(), consent: true };
    expect(await saveReaderPreference(input, admin, defaultLocale, logger)).toMatchObject({
      success: true, data: { savedEmail: commonReader },
    });
    expect((await saveReaderPreference({ ...input, companyId: cafe.id }, admin, defaultLocale, logger)).success).toBe(false);

    const list = (companyId: string) => listNewsletterRecipients({ companyId, search: "", paginationInfo: { page: 1, limit: 50 } }, admin, defaultLocale, logger);
    expect(await list(shop.id)).toMatchObject({
      success: true, data: { sender: { name: shop.name, email: shop.email }, audience: 1, recipients: [{ email: commonReader }] },
    });
    expect((await list(cafe.id)).success).toBe(false);
    const platformAudience = async () => (await campaignSchedulerService.getConsentedNewsletterAudience()).map(({ key }) => key);
    expect(await platformAudience()).toContain(normalizeEmail(commonReader));
    expect(await platformAudience()).not.toContain(normalizeEmail(cafeReader));

    await saveReaderPreference({ ...input, consent: false }, admin, defaultLocale, logger);
    expect(await list(shop.id)).toMatchObject({ success: true, data: { audience: 0 } });
    expect(await platformAudience()).toContain(commonReader);

    await saveReaderPreference(input, admin, defaultLocale, logger);
    await NewsletterUnsubscribeRepository.suppress({ email: commonReader, logger, locale: defaultLocale });
    expect(await list(shop.id)).toMatchObject({ success: true, data: { audience: 1 } });
    expect(await platformAudience()).not.toContain(commonReader);

    const sentAt = new Date();
    await db.insert(newsletterCampaigns).values([
      { companyId: shop.id, name: "Books", subject: "Books", content: "Opening hours", recipientCount: "4", openCount: "2", sentAt },
      { companyId: cafe.id, name: "Coffee", subject: "Coffee", content: "New beans", recipientCount: "10", sentAt },
    ]);
    expect((await readCompanyNewsletter(shop.id, defaultLocale)).rows).toMatchObject([
      { cells: { issue: "Books", sent: 4, opened: 2 } },
    ]);
    const editionId = crypto.randomUUID();
    const result = await NewsletterWriteRepository.write({
      companyId: shop.id,
      subject: "Do not send",
      body: "Preview only",
      confirmation: { editionId, recipientCount: 1 },
    }, admin, defaultLocale, logger);
    expect(result.success).toBe(false);
    expect(await db.select().from(newsletterCampaigns).where(eq(newsletterCampaigns.id, editionId))).toHaveLength(0);
  } finally {
    await db.delete(newsletterCampaigns).where(inArray(newsletterCampaigns.companyId, companyIds));
    await db.delete(newsletterSubscriptions).where(inArray(newsletterSubscriptions.companyId, companyIds));
    await db.delete(newsletterSubscriptions).where(platformRow);
    await db.delete(companyMembers).where(inArray(companyMembers.companyId, companyIds));
    await db.delete(companies).where(inArray(companies.id, companyIds));
  }
});

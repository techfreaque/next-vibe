import { afterAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import definition from "./definition";
import { removeNewsletterSubscription } from "./repository";

const email = `newsletter-remove-${crypto.randomUUID()}@example-test.invalid`;
const subscriptionId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

afterAll(async () => {
  await db
    .delete(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.id, subscriptionId));
});

it("previews, suppresses and repeats an administrative removal", async () => {
  await db.insert(newsletterSubscriptions).values({
    id: subscriptionId,
    email,
    name: "Test Subscriber",
    status: NewsletterSubscriptionStatus.SUBSCRIBED,
  });
  const read = async () => {
    const [row] = await db
      .select({
        status: newsletterSubscriptions.status,
        marketingConsent: newsletterSubscriptions.marketingConsent,
        unsubscribedDate: newsletterSubscriptions.unsubscribedDate,
      })
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.id, subscriptionId));
    return row;
  };
  const run = (dryRun: boolean) =>
    removeNewsletterSubscription(
      { subscriptionId, dryRun },
      defaultLocale,
      logger,
    );

  expect(
    await removeNewsletterSubscription(
      { email, dryRun: true },
      defaultLocale,
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      preview: true,
      wouldRemove: true,
      removed: false,
      subscriptionEmail: email,
      matchedSubscriptionId: subscriptionId,
      subscriberName: "Test Subscriber",
    },
  });
  expect(await read()).toMatchObject({
    status: NewsletterSubscriptionStatus.SUBSCRIBED,
    marketingConsent: true,
    unsubscribedDate: null,
  });
  expect(
    await removeNewsletterSubscription(
      { email, subscriptionId: crypto.randomUUID(), dryRun: false },
      defaultLocale,
      logger,
    ),
  ).toMatchObject({ success: false });
  expect(await read()).toMatchObject({
    status: NewsletterSubscriptionStatus.SUBSCRIBED,
    marketingConsent: true,
  });
  expect(
    await removeNewsletterSubscription(
      { email, subscriptionId, dryRun: false },
      defaultLocale,
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { preview: false, removed: true },
  });
  expect(await read()).toMatchObject({
    status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
    marketingConsent: false,
  });
  expect(await run(false)).toMatchObject({
    success: true,
    data: { preview: false, wouldRemove: false, removed: false },
  });
});

it("keeps an ID lookup valid when the email input is cleared", () => {
  expect(definition.POST.formSchema.parse({ email: "  ", subscriptionId }))
    .toMatchObject({ email: undefined, subscriptionId, dryRun: true });
  expect(definition.POST.formSchema.safeParse({ email: "not-an-email" }).success)
    .toBe(false);
});

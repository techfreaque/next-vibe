import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "next-vibe/agent/chat/testing/e2e-seed";

import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import { scopedTranslation } from "./i18n";
import { NewsletterSubscribeRepository } from "./repository";

it("does not name the account behind a subscribed address to someone else", async () => {
  const stamp = crypto.randomUUID();
  const accounts: E2EAccount[] = [];
  const email = `newsletter-owner-${stamp}@example.invalid`;
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const owner = await createE2EUser(email);
    accounts.push(owner);
    const other = await createE2EUser(`newsletter-other-${stamp}@example.invalid`);
    accounts.push(other);
    await db.insert(newsletterSubscriptions).values({
      email,
      status: NewsletterSubscriptionStatus.SUBSCRIBED,
      marketingConsent: true,
      leadId: owner.user.leadId,
      userId: owner.user.id,
    });
    const subscribe = (
      user: JwtPayloadType,
    ): ReturnType<typeof NewsletterSubscribeRepository.subscribe> =>
      NewsletterSubscribeRepository.subscribe(
        { email, name: undefined, preferences: undefined },
        user,
        defaultLocale,
        logger,
        t,
      );
    expect(await subscribe(owner.user)).toMatchObject({
      success: true,
      data: { userId: owner.user.id },
    });
    const foreign = await subscribe(other.user);
    expect(foreign.success, JSON.stringify(foreign)).toBe(true);
    expect(JSON.stringify(foreign)).not.toContain(owner.user.id);
  } finally {
    await db
      .delete(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.email, email));
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);

/**
 * An installation that switched the newsletter off: no mail leaves with an
 * unsubscribe link, a failed payment is still reported. The module is off only
 * inside this test, and the rows belong to its own user.
 */
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";
import * as actualStore from "next-vibe/core/installation-modules/store.server";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CampaignType } from "@/messenger/accounts/enum";
import { scopedTranslation as smtpTranslation } from "@/messenger/providers/email/smtp-client/i18n";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { PaymentProvider } from "@/payment/enum";
import { subscriptions } from "@/subscription/db";
import { SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";

import { lifecycleEnrollments } from "./db";
import { runLifecycle, type SettingsValues } from "./engine";
import { LifecycleJourney } from "./enum";
import { REWRITE_START } from "./journeys";
import type { LifecycleMail } from "./transport";

const store = { ...actualStore };
let hasNewsletter = false;
void mock.module("next-vibe/core/installation-modules/store.server", () => ({
  ...store,
  isCreditSalesOn: async (): Promise<boolean> => true,
  isModuleOn: async (id: InstallationModuleId): Promise<boolean> =>
    id !== "newsletter" || hasNewsletter,
}));

const logger = createEndpointLogger(false, defaultLocale);
const HOUR = 3_600_000;
const NOW = new Date(Math.max(Date.now(), REWRITE_START.getTime() + 24 * HOUR));
const settings: SettingsValues = {
  paused: false,
  minHoursBetweenEmails: 0,
  maxSendsPerRun: 100,
  requireUserMarketingConsent: false,
  autoEnrollWindowDays: 14,
};
const run = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const signup = `no-nl-${run}-signup@example-test.invalid`;
const pastDue = `no-nl-${run}-pastdue@example-test.invalid`;

async function makeUser(email: string, createdAt: Date): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      email,
      password: "x",
      privateName: "Test",
      publicName: "Test",
      locale: defaultLocale,
      emailVerified: true,
      marketingConsent: true,
      createdAt,
    })
    .returning({ id: users.id });
  return user.id;
}

async function sendDue(): Promise<LifecycleMail[]> {
  const sent: LifecycleMail[] = [];
  await runLifecycle({
    now: NOW,
    dryRun: false,
    settings,
    logger,
    onlyEmails: [signup, pastDue],
    checkDomain: async () => "reachable",
    transport: {
      send: async (mail) => {
        sent.push(mail);
        return success({ messageId: `mock-${sent.length}` });
      },
    },
  });
  return sent;
}

describe("without the newsletter module", () => {
  beforeAll(async () => {
    const signupId = await makeUser(signup, new Date(NOW.getTime() - 25 * HOUR));
    await db.insert(lifecycleEnrollments).values({
      email: signup,
      userId: signupId,
      locale: defaultLocale,
      journey: LifecycleJourney.UNPAID_SIGNUP,
      firstDueAt: new Date(NOW.getTime() - HOUR),
      nextDueAt: new Date(NOW.getTime() - HOUR),
    });
    await db.insert(subscriptions).values({
      userId: await makeUser(pastDue, new Date(NOW.getTime() - 90 * 24 * HOUR)),
      provider: PaymentProvider.WHOP,
      status: SubscriptionStatus.PAST_DUE,
      planId: SubscriptionPlan.SUBSCRIPTION,
      paymentFailedAt: new Date(NOW.getTime() - HOUR),
      gracePeriodEndsAt: new Date(NOW.getTime() + 24 * HOUR),
    });
  });

  afterAll(async () => {
    await db
      .delete(lifecycleEnrollments)
      .where(inArray(lifecycleEnrollments.email, [signup, pastDue]));
    await db.delete(users).where(inArray(users.email, [signup, pastDue]));
  });

  it("reports a failed payment and holds the journeys until it is on again", async () => {
    const sent = await sendDue();
    expect(sent.map(({ to }) => to)).toEqual([pastDue]);
    expect(sent[0].unsubscribeUrl).toBeNull();

    hasNewsletter = true;
    try {
      const later = await sendDue();
      expect(later.map(({ to }) => to)).toEqual([signup]);
      expect(later[0].unsubscribeUrl).toContain("/newsletter/unsubscribe/");
    } finally {
      hasNewsletter = false;
    }
    expect(
      await db
        .select({ nextStep: lifecycleEnrollments.nextStep })
        .from(lifecycleEnrollments)
        .where(eq(lifecycleEnrollments.email, signup)),
    ).toEqual([{ nextStep: 1 }]);
  });

  it("refuses any mail whose unsubscribe link would lead nowhere", async () => {
    const { t } = smtpTranslation.scopedT(defaultLocale);
    const result = await SmtpSendingRepository.sendEmail(
      {
        to: signup,
        subject: "Hi",
        html: "<p>Hi</p>",
        senderName: "Ops",
        unsubscribeUrl: "https://example.com/unsubscribe",
        selectionCriteria: {
          campaignType: CampaignType.NEWSLETTER,
          emailJourneyVariant: null,
          emailCampaignStage: null,
          country: "DE",
          language: "de",
        },
      },
      logger,
      t,
    );
    expect(result).toMatchObject({
      success: false,
      message: t("sending.errors.newsletterOff"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });
});

/**
 * Lifecycle engine - enrollment, idempotency, frequency cap, exit-on-goal,
 * unsubscribe, backfill dry-run. Requires the dev DB. The transport is a
 * recording mock: NO mail is ever sent. All work is scoped to test emails
 * (`onlyEmails`) so no real/seeded contact is touched.
 */

import { createHash } from "node:crypto";

import { eq, inArray } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { recipientDeliveryFailures } from "@/messenger/messages/db";
import { recordRecipientDeliveryFailure } from "@/messenger/messages/recipient-delivery";
import { systemMailboxSuppressionRules } from "@/messenger/system-mailbox/suppression/db";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { paymentEnv } from "@/payment/env";
import { subscriptions } from "@/subscription/db";
import { SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";
import { SignupBounceReason } from "@/user/public/signup/bounce-reason";
import { parseDeliveryReport } from "@/user/public/signup/bounces/delivery-report";
import { accountEmailChallenges } from "@/user/public/verify-email/db";

import { sendPaymentFailedNotices } from "./billing-notices";
import {
  lifecycleBillingNotices,
  lifecycleEnrollments,
  lifecycleSends,
} from "./db";
import { recordLifecycleDeliveryReport } from "./delivery-reports";
import {
  advanceDue as advance,
  exitAllForEmail,
  planContacts as plan,
  runBackfill as backfill,
  runLifecycle as run,
  type SettingsValues,
} from "./engine";
import {
  LifecycleEnrollmentStatus,
  LifecycleExitReason,
  LifecycleJourney,
} from "./enum";
import { scopedTranslation } from "./i18n";
import type { LifecycleMail, LifecycleTransport } from "./transport";

const logger = createEndpointLogger(false, defaultLocale);
const RUN = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const addr = (name: string): string => `lc-${RUN}-${name}@example-test.invalid`;

const E = {
  inactive: addr("inactive"),
  engaged: addr("engaged"),
  noConsent: addr("noconsent"),
  paid: addr("paid"),
  unsubUser: addr("unsubuser"),
  nlConfirmed: addr("nl-confirmed"),
  nlPending: addr("nl-pending"),
  nlUnsub: addr("nl-unsub"),
  capped: addr("capped"),
  quiet: addr("quiet"),
  gone: addr("gone"),
};
const ALL = Object.values(E);
/** Contacts created inside single tests (not part of the segment counts). */
const EXTRA = {
  goal: addr("goal"),
  unsubLater: addr("unsub-later"),
  signupSequence: addr("signup-sequence"),
  signupPays: addr("signup-pays"),
  signupUnverified: addr("signup-unverified"),
  signupDnc: addr("signup-dnc"),
  signupMicrosoft: `lc-${RUN}@hotmail.co.uk`,
  signupFailed: addr("signup-failed"),
  signupBounced: addr("signup-bounced"),
  signupPreviousMailFailed: addr("signup-previous-mail-failed"),
  signupComplained: addr("signup-complained"),
  signupDisposable: addr("signup-disposable"),
  signupUnreachable: addr("signup-unreachable"),
  signupDomainChanged: addr("signup-domain-changed"),
  signupDelayed: addr("signup-delayed"),
  signupConflictingReport: addr("signup-conflicting-report"),
  signupSenderBlocked: addr("signup-sender-blocked"),
  signupHardBounce: addr("signup-hard-bounce"),
  signupDeletedDuringPlanning: addr("signup-deleted-during-planning"),
  signupKeptDuringPlanning: addr("signup-kept-during-planning"),
  signupNeverChatted: addr("signup-never-chatted"),
  staleJourney: addr("stale-journey"),
};
const dncDigest = createHash("sha256").update(EXTRA.signupDnc).digest("hex");

const live: SettingsValues = {
  paused: false,
  minHoursBetweenEmails: 48,
  maxSendsPerRun: 100,
  requireUserMarketingConsent: true,
  autoEnrollWindowDays: 14,
};
const paused: SettingsValues = { ...live, paused: true };

const HOUR = 3_600_000;
const NOW = new Date();
const LATER = new Date(NOW.getTime() + 100 * HOUR);

const userIds: string[] = [];
const leadIds: string[] = [];

const reachable = async (): Promise<"reachable"> => "reachable";
const planContacts = (options: Parameters<typeof plan>[0]): ReturnType<typeof plan> =>
  plan({ checkDomain: reachable, ...options });
const advanceDue = (options: Parameters<typeof advance>[0]): ReturnType<typeof advance> =>
  advance({ checkDomain: reachable, ...options });
const runBackfill = (options: Parameters<typeof backfill>[0]): ReturnType<typeof backfill> =>
  backfill({ checkDomain: reachable, ...options });
const runLifecycle = (options: Parameters<typeof run>[0]): ReturnType<typeof run> =>
  run({ checkDomain: reachable, ...options });

function recordingTransport(failFor?: string): {
  transport: LifecycleTransport;
  sent: LifecycleMail[];
} {
  const sent: LifecycleMail[] = [];
  return {
    sent,
    transport: {
      send: async (mail) => {
        if (failFor && mail.to === failFor) {
          return fail({
            message: scopedTranslation
              .scopedT(defaultLocale)
              .t("errors.server.description"),
            errorType: ErrorResponseTypes.EMAIL_ERROR,
          });
        }
        sent.push(mail);
        return success({ messageId: mail.messageId ?? `mock-${sent.length}` });
      },
    },
  };
}

async function makeUser(
  email: string,
  opts: { marketingConsent?: boolean } = {},
): Promise<string> {
  const [u] = await db
    .insert(users)
    .values({
      email,
      password: "x",
      privateName: "Test",
      publicName: "Test",
      locale: defaultLocale,
      emailVerified: true,
      marketingConsent: opts.marketingConsent ?? true,
    })
    .returning({ id: users.id });
  userIds.push(u.id);
  return u.id;
}

async function makeChat(userId: string, at: Date = new Date()): Promise<void> {
  await db.insert(chatThreads).values({
    userId,
    title: "t",
    rootFolderId: DefaultFolderId.PRIVATE,
    createdAt: at,
    updatedAt: at,
  });
}

/** Account wallet with nothing left this month and a usage row that drained it. */
async function drainPool(userId: string): Promise<void> {
  const [wallet] = await db
    .insert(creditWallets)
    .values({
      userId,
      balance: 0,
      freeCreditsRemaining: 0,
      freePeriodId: new Date().toISOString().slice(0, 7),
    })
    .returning({ id: creditWallets.id });
  await db.insert(creditTransactions).values({
    walletId: wallet.id,
    amount: -3,
    balanceAfter: 0,
    type: CreditTransactionType.USAGE,
  });
}

async function makeNewsletter(
  email: string,
  status: (typeof NewsletterSubscriptionStatus)[keyof typeof NewsletterSubscriptionStatus],
  confirmed: boolean,
): Promise<void> {
  await db.insert(newsletterSubscriptions).values({
    email,
    status,
    confirmedAt: confirmed ? new Date() : null,
    marketingConsent: true,
  });
}

async function enrollmentFor(
  email: string,
): Promise<typeof lifecycleEnrollments.$inferSelect | undefined> {
  const [row] = await db
    .select()
    .from(lifecycleEnrollments)
    .where(eq(lifecycleEnrollments.email, email));
  return row;
}

beforeAll(async () => {
  await makeUser(E.inactive);
  const engaged = await makeUser(E.engaged);
  await makeChat(engaged);
  await drainPool(engaged);
  const quiet = await makeUser(E.quiet);
  await makeChat(quiet, new Date(NOW.getTime() - 10 * 24 * HOUR));
  const gone = await makeUser(E.gone);
  await makeChat(gone, new Date(NOW.getTime() - 40 * 24 * HOUR));
  // Quiet chatter without consent: WHATS_NEW is a marketing journey -> held.
  // (Service journeys like FIRST_CHAT need no consent.)
  const noConsent = await makeUser(E.noConsent, { marketingConsent: false });
  await makeChat(noConsent, new Date(NOW.getTime() - 10 * 24 * HOUR));
  const paid = await makeUser(E.paid);
  await makeChat(paid);
  await db.insert(paymentTransactions).values({
    userId: paid,
    amount: "5.00",
    currency: "EUR",
    status: PaymentStatus.SUCCEEDED,
  });
  await makeUser(E.unsubUser);
  await makeNewsletter(
    E.unsubUser,
    NewsletterSubscriptionStatus.UNSUBSCRIBED,
    true,
  );
  await makeNewsletter(
    E.nlConfirmed,
    NewsletterSubscriptionStatus.SUBSCRIBED,
    true,
  );
  await makeNewsletter(
    E.nlPending,
    NewsletterSubscriptionStatus.PENDING,
    false,
  );
  await makeNewsletter(
    E.nlUnsub,
    NewsletterSubscriptionStatus.UNSUBSCRIBED,
    true,
  );
  const cappedUser = await makeUser(E.capped);
  const [lead] = await db
    .insert(leads)
    .values({
      email: E.capped,
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country: "DE",
      language: "de",
      convertedUserId: cappedUser,
      lastEmailSentAt: new Date(LATER.getTime() - HOUR),
    })
    .returning({ id: leads.id });
  leadIds.push(lead.id);
});

afterAll(async () => {
  await db.delete(recipientDeliveryFailures).where(inArray(recipientDeliveryFailures.email, Object.values(EXTRA)));
  const everyone = [...ALL, ...Object.values(EXTRA)];
  await db.delete(systemMailboxSuppressionRules).where(eq(systemMailboxSuppressionRules.digest, dncDigest));
  await db
    .delete(lifecycleEnrollments)
    .where(inArray(lifecycleEnrollments.email, everyone));
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.email, everyone));
  if (leadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, leadIds));
  }
  if (userIds.length > 0) {
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.userId, userIds));
    await db.delete(chatThreads).where(inArray(chatThreads.userId, userIds));
    await db.delete(users).where(inArray(users.id, userIds));
  }
});

describe("lifecycle engine", () => {
  it("counts held contacts and plans eligible contacts across classification batches", async () => {
    const pending = Array.from({ length: 501 }, (_, index) =>
      addr(`pending-batch-${index}`),
    );
    const eligible = addr("confirmed-batch");
    const onlyEmails = [...pending, eligible];
    try {
      await db.insert(newsletterSubscriptions).values(
        pending.map((email) => ({
          email,
          status: NewsletterSubscriptionStatus.PENDING,
          marketingConsent: true,
        })),
      );
      await makeNewsletter(eligible, NewsletterSubscriptionStatus.SUBSCRIBED, true);
      const result = await planContacts({
        mode: "backfill",
        now: NOW,
        settings: live,
        onlyEmails,
      });
      expect(result.held.pendingNewsletter).toBe(pending.length);
      expect(result.toEnroll.map(({ snapshot }) => snapshot.email)).toEqual([
        eligible,
      ]);
    } finally {
      await db
        .delete(newsletterSubscriptions)
        .where(inArray(newsletterSubscriptions.email, onlyEmails));
    }
  });

  it("backfill dry-run reports segment counts and enrolls nothing", async () => {
    const result = await runBackfill({
      dryRun: true,
      spreadHours: 72,
      now: NOW,
      settings: live,
      onlyEmails: ALL,
    });
    const count = (j: string): number =>
      result.perJourney.find((p) => p.journey === j)?.eligible ?? -1;
    // inactive + capped (capped is eligible; the cap only delays the send)
    expect(count(LifecycleJourney.FIRST_CHAT)).toBe(2);
    expect(count(LifecycleJourney.OUT_OF_CREDITS)).toBe(1);
    expect(count(LifecycleJourney.WHATS_NEW)).toBe(1);
    expect(count(LifecycleJourney.WIN_BACK)).toBe(1);
    expect(count(LifecycleJourney.NEWSLETTER_INVITE)).toBe(1);
    // The scheduled run only picks up contacts whose first email falls due
    // inside the 14-day window: the 40-day-quiet one crossed 30 days 10 days ago
    // (inside), and every other trigger is recent.
    const auto = (j: string): number =>
      result.perJourney.find((p) => p.journey === j)?.autoEligible ?? -1;
    expect(auto(LifecycleJourney.WIN_BACK)).toBe(1);
    expect(auto(LifecycleJourney.WHATS_NEW)).toBe(1);
    expect(result.held.noConsent).toBe(1);
    // The pack buyer (paid, no subscription, active today) is a lapsed payer
    // with nothing due.
    expect(result.held.nothingDue).toBeGreaterThanOrEqual(1);
    expect(result.held.suppressed).toBe(2); // unsubscribed user + unsubscribed newsletter
    expect(result.held.pendingNewsletter).toBe(1);
    expect(await enrollmentFor(E.inactive)).toBeUndefined();
  });

  it("backfill enrolls eligible contacts only, spread over the window, and is idempotent", async () => {
    const first = await runBackfill({
      dryRun: false,
      spreadHours: 72,
      now: NOW,
      settings: live,
      onlyEmails: ALL,
    });
    expect(first.perJourney.reduce((n, p) => n + p.enrolled, 0)).toBe(6);

    for (const excluded of [
      E.noConsent,
      E.paid,
      E.unsubUser,
      E.nlPending,
      E.nlUnsub,
    ]) {
      expect(await enrollmentFor(excluded), excluded).toBeUndefined();
    }
    const rows = await db
      .select()
      .from(lifecycleEnrollments)
      .where(inArray(lifecycleEnrollments.email, ALL));
    expect(rows).toHaveLength(6);
    expect(rows.every((r) => r.fromBackfill)).toBe(true);
    const dues = rows.map((r) => r.nextDueAt.getTime());
    expect(Math.max(...dues)).toBeLessThan(NOW.getTime() + 72 * HOUR);
    expect(new Set(dues).size).toBe(6);

    const second = await runBackfill({
      dryRun: false,
      spreadHours: 72,
      now: NOW,
      settings: live,
      onlyEmails: ALL,
    });
    expect(second.perJourney.reduce((n, p) => n + p.enrolled, 0)).toBe(0);
    const again = await db
      .select()
      .from(lifecycleEnrollments)
      .where(inArray(lifecycleEnrollments.email, ALL));
    expect(again).toHaveLength(6);

    // auto mode also never double-enrolls
    const plan = await planContacts({
      mode: "auto",
      now: NOW,
      settings: live,
      onlyEmails: ALL,
    });
    expect(plan.toEnroll).toHaveLength(0);
  });

  it("kill switch: paused sends nothing and enrolls nothing", async () => {
    const { transport, sent } = recordingTransport();
    const advanced = await advanceDue({
      now: LATER,
      settings: paused,
      transport,
      logger,
      onlyEmails: ALL,
    });
    const run = await runLifecycle({
      dryRun: false,
      logger,
      transport,
      now: LATER,
      settings: paused,
      onlyEmails: ALL,
    });
    expect(advanced).toEqual({ sent: 0, exited: 0, deferred: 0, failed: 0 });
    expect(run.paused).toBe(true);
    expect(run.sent).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it("sends step 0 once, honors the frequency cap, never sends a step twice", async () => {
    const { transport, sent } = recordingTransport();
    const first = await advanceDue({
      now: LATER,
      settings: live,
      transport,
      logger,
      onlyEmails: ALL,
    });
    // capped contact (lead.lastEmailSentAt = 1h before send time) is deferred, the other 5 go out
    expect(first.sent).toBe(5);
    expect(first.deferred).toBe(1);
    expect(sent.map((m) => m.to).toSorted()).toEqual(
      [E.inactive, E.engaged, E.nlConfirmed, E.quiet, E.gone].toSorted(),
    );
    expect(sent.find((m) => m.to === E.nlConfirmed)?.newsletterOnly).toBe(true);
    expect(sent.every((m) => m.html.includes("unsubscribe"))).toBe(true);

    // Single-email journeys complete on send; first chat and the invite have
    // a second step, scheduled from this send.
    const gone = await enrollmentFor(E.gone);
    expect(gone?.nextStep).toBe(1);
    expect(gone?.status).toBe(LifecycleEnrollmentStatus.COMPLETED);
    const row = await enrollmentFor(E.inactive);
    expect(row?.nextStep).toBe(1);
    expect(row?.status).toBe(LifecycleEnrollmentStatus.ACTIVE);
    expect(row?.nextDueAt.getTime()).toBe(LATER.getTime() + 96 * HOUR);
    expect((await enrollmentFor(E.nlConfirmed))?.status).toBe(
      LifecycleEnrollmentStatus.ACTIVE,
    );
    // Each journey got its own email (subjects differ)
    expect(new Set(sent.map((m) => m.subject)).size).toBe(5);

    // Same instant again: nothing due / nothing re-sent.
    const second = await advanceDue({
      now: LATER,
      settings: live,
      transport,
      logger,
      onlyEmails: ALL,
    });
    expect(second.sent).toBe(0);
    expect(sent).toHaveLength(5);

    const sendRows = await db
      .select()
      .from(lifecycleSends)
      .where(inArray(lifecycleSends.email, ALL));
    expect(sendRows).toHaveLength(5);
  });

  it("a pre-existing send claim blocks a duplicate send of that step", async () => {
    const capped = await enrollmentFor(E.capped);
    expect(capped?.nextStep).toBe(0);
    await db.insert(lifecycleSends).values({
      enrollmentId: capped?.id ?? "",
      email: E.capped,
      step: 0,
    });
    const { transport, sent } = recordingTransport();
    // far enough that the cap has released
    const far = new Date(NOW.getTime() + 300 * HOUR);
    const r = await advanceDue({
      now: far,
      settings: live,
      transport,
      logger,
      onlyEmails: [E.capped],
    });
    expect(r.sent).toBe(0);
    expect(sent.filter((m) => m.to === E.capped)).toHaveLength(0);
  });

  it("exits quietly when the goal is met (first chat)", async () => {
    const goalUser = await makeUser(EXTRA.goal);
    await runBackfill({
      dryRun: false,
      spreadHours: 1,
      now: NOW,
      settings: live,
      onlyEmails: [EXTRA.goal],
    });
    expect((await enrollmentFor(EXTRA.goal))?.journey).toBe(
      LifecycleJourney.FIRST_CHAT,
    );
    await makeChat(goalUser);
    const { transport, sent } = recordingTransport();
    const far = new Date(NOW.getTime() + 300 * HOUR);
    const r = await advanceDue({
      now: far,
      settings: live,
      transport,
      logger,
      onlyEmails: [EXTRA.goal],
    });
    expect(r.exited).toBe(1);
    expect(sent).toHaveLength(0);
    const row = await enrollmentFor(EXTRA.goal);
    expect(row?.status).toBe(LifecycleEnrollmentStatus.EXITED);
    expect(row?.exitReason).toBe(LifecycleExitReason.GOAL_MET);
    expect(row?.convertedAt).not.toBeNull();
  });

  it("unsubscribe exits all active journeys immediately", async () => {
    await makeUser(EXTRA.unsubLater);
    await runBackfill({
      dryRun: false,
      spreadHours: 1,
      now: NOW,
      settings: live,
      onlyEmails: [EXTRA.unsubLater],
    });
    const exited = await exitAllForEmail(
      EXTRA.unsubLater,
      LifecycleExitReason.UNSUBSCRIBED,
    );
    expect(exited).toBe(1);
    const row = await enrollmentFor(EXTRA.unsubLater);
    expect(row?.status).toBe(LifecycleEnrollmentStatus.EXITED);
    expect(row?.exitReason).toBe(LifecycleExitReason.UNSUBSCRIBED);
    const { transport, sent } = recordingTransport();
    const far = new Date(NOW.getTime() + 300 * HOUR);
    await advanceDue({
      now: far,
      settings: live,
      transport,
      logger,
      onlyEmails: [EXTRA.unsubLater],
    });
    expect(sent).toHaveLength(0);
  });

  it("suppression is re-checked at send time (late unsubscribe)", async () => {
    await db
      .update(newsletterSubscriptions)
      .set({ status: NewsletterSubscriptionStatus.UNSUBSCRIBED })
      .where(eq(newsletterSubscriptions.email, E.nlConfirmed));
    const { transport, sent } = recordingTransport();
    const far = new Date(NOW.getTime() + 300 * HOUR);
    const r = await advanceDue({
      now: far,
      settings: live,
      transport,
      logger,
      onlyEmails: [E.nlConfirmed],
    });
    expect(r.exited).toBe(1);
    expect(sent).toHaveLength(0);
    expect((await enrollmentFor(E.nlConfirmed))?.exitReason).toBe(
      LifecycleExitReason.UNSUBSCRIBED,
    );
  });

  it("transport failure releases the claim and retries; no step is lost", async () => {
    const email = E.capped;
    await db
      .update(leads)
      .set({ lastEmailSentAt: null })
      .where(inArray(leads.id, leadIds));
    await db.delete(lifecycleSends).where(eq(lifecycleSends.email, email));
    const failing = recordingTransport(email);
    const far = new Date(NOW.getTime() + 300 * HOUR);
    const r = await advanceDue({
      now: far,
      settings: live,
      transport: failing.transport,
      logger,
      onlyEmails: [email],
    });
    expect(r.failed).toBe(1);
    const row = await enrollmentFor(email);
    expect(row?.failCount).toBe(1);
    expect(row?.status).toBe(LifecycleEnrollmentStatus.ACTIVE);
    expect(row?.nextStep).toBe(0);
    const claims = await db
      .select()
      .from(lifecycleSends)
      .where(eq(lifecycleSends.email, email));
    expect(claims).toHaveLength(0);

    const ok = recordingTransport();
    const later = new Date(far.getTime() + 2 * HOUR);
    const retry = await advanceDue({
      now: later,
      settings: live,
      transport: ok.transport,
      logger,
      onlyEmails: [email],
    });
    expect(retry.sent).toBe(1);
    expect((await enrollmentFor(email))?.nextStep).toBe(1);
  });

  it("keeps paused Stripe dunning out of lifecycle mail while Whop remains eligible", async () => {
    const stripeEmail = addr("pastdue-paused-stripe");
    const whopEmail = addr("pastdue-whop");
    const stripeUserId = await makeUser(stripeEmail);
    const whopUserId = await makeUser(whopEmail);
    const pastDue = {
      status: SubscriptionStatus.PAST_DUE,
      planId: SubscriptionPlan.SUBSCRIPTION,
      paymentFailedAt: new Date(NOW.getTime() - HOUR),
      gracePeriodEndsAt: new Date(NOW.getTime() + HOUR),
    };
    const buyerIds = [stripeUserId, whopUserId];
    await db.insert(subscriptions).values([
      { ...pastDue, userId: stripeUserId, provider: PaymentProvider.STRIPE },
      { ...pastDue, userId: whopUserId, provider: PaymentProvider.WHOP },
    ]);
    const { transport, sent } = recordingTransport();
    const input = {
      now: NOW,
      transport,
      logger,
      onlyEmails: [stripeEmail, whopEmail],
    };
    const originalPause = paymentEnv.STRIPE_CHECKOUT_PAUSED;
    paymentEnv.STRIPE_CHECKOUT_PAUSED = "true";
    try {
      const preview = await runLifecycle({
        ...input,
        dryRun: true,
        settings: live,
      });
      expect(preview.sent).toBe(0);
      expect(sent).toHaveLength(0);

      await sendPaymentFailedNotices(input);
      await sendPaymentFailedNotices(input);
      expect(sent.map((notice) => notice.to)).toEqual([whopEmail]);

      const claimed = await db
        .select({ email: lifecycleBillingNotices.email })
        .from(lifecycleBillingNotices)
        .innerJoin(
          subscriptions,
          eq(subscriptions.id, lifecycleBillingNotices.subscriptionId),
        )
        .where(inArray(subscriptions.userId, buyerIds));
      expect(claimed).toEqual([{ email: whopEmail }]);
    } finally {
      paymentEnv.STRIPE_CHECKOUT_PAUSED = originalPause;
    }
  });

  it("payment failed: one transactional notice per dunning episode, ignores the marketing cap", async () => {
    const email = addr("pastdue");
    const userId = await makeUser(email, { marketingConsent: false });
    const failedAt = new Date(NOW.getTime() - HOUR);
    const [sub] = await db
      .insert(subscriptions)
      .values({
        userId,
        provider: PaymentProvider.WHOP,
        status: SubscriptionStatus.PAST_DUE,
        planId: SubscriptionPlan.SUBSCRIPTION,
        paymentFailedAt: failedAt,
        gracePeriodEndsAt: new Date(NOW.getTime() + 6 * 24 * HOUR),
      })
      .returning({ id: subscriptions.id });
    const { transport, sent } = recordingTransport();
    const first = await sendPaymentFailedNotices({
      now: NOW,
      transport,
      logger,
      onlyEmails: [email],
    });
    expect(first.sent).toBe(1);
    expect(sent[0].transactional).toBe(true);
    // Billing notices are not optional: no opt-out link, no List-Unsubscribe.
    expect(sent[0].unsubscribeUrl).toBeNull();
    expect(sent[0].text).toContain("billing notice");
    expect(sent[0].html).not.toContain("/newsletter/unsubscribe");
    const { t } = scopedTranslation.scopedT(defaultLocale);
    expect(sent[0].subject).toBe(t("emails.paymentFailed.subject"));
    // Retries of the same failed invoice: nothing new.
    const again = await sendPaymentFailedNotices({
      now: NOW,
      transport,
      logger,
      onlyEmails: [email],
    });
    expect(again.sent).toBe(0);
    // Paid, then a new failure later: a new episode gets one new notice.
    await db
      .update(subscriptions)
      .set({ paymentFailedAt: new Date(NOW.getTime() + 30 * 24 * HOUR) })
      .where(eq(subscriptions.id, sub.id));
    const next = await sendPaymentFailedNotices({
      now: NOW,
      transport,
      logger,
      onlyEmails: [email],
    });
    expect(next.sent).toBe(1);
    expect(sent).toHaveLength(2);
    // Grace period over: no notice.
    await db
      .update(subscriptions)
      .set({
        paymentFailedAt: new Date(NOW.getTime() + 60 * 24 * HOUR),
        gracePeriodEndsAt: new Date(NOW.getTime() - HOUR),
      })
      .where(eq(subscriptions.id, sub.id));
    const expired = await sendPaymentFailedNotices({
      now: NOW,
      transport,
      logger,
      onlyEmails: [email],
    });
    expect(expired.sent).toBe(0);
  });
});

describe("Unpaid signup series", () => {
  const signupAt = new Date();
  const day = (n: number): Date => new Date(signupAt.getTime() + n * 24 * HOUR);

  async function seedSignup(email: string, verified = true): Promise<string> {
    const id = await makeUser(email, { marketingConsent: false });
    await db.update(users).set({
      createdAt: signupAt,
      emailVerified: verified,
      locale: "en-US",
      signupLocale: "de-DE",
    }).where(eq(users.id, id));
    return id;
  }

  it("skips a deleted signup and still enrolls the rest of the batch", async () => {
    const removed = EXTRA.signupDeletedDuringPlanning;
    const kept = EXTRA.signupKeptDuringPlanning;
    const deletedId = await seedSignup(removed);
    await seedSignup(kept);
    const mailer = recordingTransport();
    const result = await runLifecycle({
      now: day(0),
      settings: live,
      logger,
      signupOnly: true,
      dryRun: false,
      onlyEmails: [removed, kept],
      transport: mailer.transport,
      checkDomain: async (email) => {
        if (email === removed) {
          await db.delete(users).where(eq(users.id, deletedId));
        }
        return "reachable";
      },
    });
    expect(result.enrolled).toBe(1);
    expect(await enrollmentFor(removed)).toBeUndefined();
    expect(await enrollmentFor(kept)).toBeDefined();
    expect(mailer.sent).toHaveLength(0);
  });

  it("holds existing bounce and complaint markers and disposable domains before enrollment; a failed probe does not hold a confirmed address", async () => {
    const userId = await seedSignup(EXTRA.signupBounced);
    await db.insert(accountEmailChallenges).values({
      userId,
      email: EXTRA.signupBounced,
      codeHash: "fixture",
      sentAt: signupAt,
      bounced: true,
    });
    await seedSignup(EXTRA.signupComplained);
    await makeNewsletter(EXTRA.signupComplained, NewsletterSubscriptionStatus.COMPLAINED, true);
    await seedSignup(EXTRA.signupPreviousMailFailed);
    await recordRecipientDeliveryFailure(EXTRA.signupPreviousMailFailed.toUpperCase(), day(0));
    await seedSignup(EXTRA.signupDisposable);
    await seedSignup(EXTRA.signupUnreachable);
    const mailer = recordingTransport();
    const options: Parameters<typeof runLifecycle>[0] = {
      now: day(1), settings: live, logger, signupOnly: true, dryRun: false,
      onlyEmails: [EXTRA.signupBounced, EXTRA.signupComplained, EXTRA.signupPreviousMailFailed, EXTRA.signupDisposable, EXTRA.signupUnreachable],
      transport: mailer.transport,
      checkDomain: async (email) => {
        expect([EXTRA.signupDisposable, EXTRA.signupUnreachable]).toContain(email);
        return email === EXTRA.signupDisposable ? "disposable" : "unreachable";
      },
    };
    // The confirmed signup proved it receives our mail: the probe's
    // "unreachable" (run from the app node) does not hold it.
    expect((await runLifecycle(options)).enrolled).toBe(1);
    expect(await enrollmentFor(EXTRA.signupUnreachable)).toBeDefined();
    expect(await enrollmentFor(EXTRA.signupDisposable)).toBeUndefined();
    expect(mailer.sent.map((mail) => mail.to)).toEqual([EXTRA.signupUnreachable]);
  });

  it("rechecks the domain before sending an existing enrollment", async () => {
    const email = EXTRA.signupDomainChanged;
    await seedSignup(email);
    const mailer = recordingTransport();
    const options: Parameters<typeof runLifecycle>[0] = {
      now: day(0), settings: live, logger, signupOnly: true, dryRun: false,
      onlyEmails: [email], transport: mailer.transport,
    };
    expect((await runLifecycle(options)).enrolled).toBe(1);
    expect((await runLifecycle({
      ...options, now: day(1), checkDomain: async () => "disposable",
    })).exited).toBe(1);
    expect(mailer.sent).toHaveLength(0);
  });

  it("stops day 3 and 7 after a correlated mailbox-full delay or hard bounce", async () => {
    const mailbox = "sender@example.com";
    for (const [email, action, diagnostic] of [
      [EXTRA.signupDelayed, "delayed", "452 4.2.2 The recipient's inbox is out of storage space"],
      [EXTRA.signupHardBounce, "failed", "550 5.1.1 Mailbox not found"],
    ]) {
      await seedSignup(email);
      const mailer = recordingTransport();
      const runAt = (now: Date) => runLifecycle({
        now, settings: live, logger, signupOnly: true, dryRun: false,
        onlyEmails: [email], transport: mailer.transport,
      });
      expect((await runAt(day(1))).sent).toBe(1);
      const id = mailer.sent[0]?.messageId;
      expect(id).toBeDefined();
      const report = await parseDeliveryReport(Buffer.from([
        "From: Mail Delivery System <postmaster@example.com>",
        `To: ${mailbox}`,
        "MIME-Version: 1.0",
        'Content-Type: multipart/report; report-type=delivery-status; boundary="report"',
        "",
        "--report",
        "Content-Type: message/delivery-status",
        "",
        "Reporting-MTA: dns; mx.example.com",
        `Original-Envelope-Id: ${id?.slice(1, -1)}`,
        "",
        `Final-Recipient: rfc822; ${email}`,
        `Action: ${action}`,
        `Status: ${action === "delayed" ? "4.2.2" : "5.1.1"}`,
        `Diagnostic-Code: smtp; ${diagnostic}`,
        "",
        "--report--",
      ].join("\r\n")));
      expect(report?.envelopeMessageId).toBe(id);
      if (!report) {
        return;
      }
      expect(await recordLifecycleDeliveryReport({
        ...report, failures: report.failures.map((failure) => ({
          ...failure, recipient: "unrelated@example.com",
        })),
      }, day(2), mailbox, logger)).toBe(0);
      const reports = await Promise.all([
        recordLifecycleDeliveryReport(report, day(2), mailbox, logger),
        recordLifecycleDeliveryReport(report, day(2), mailbox, logger),
      ]);
      expect(reports.sort()).toEqual([0, 1]);
      const [suppression] = await db.select({
        firstFailedAt: recipientDeliveryFailures.firstFailedAt,
      }).from(recipientDeliveryFailures).where(eq(recipientDeliveryFailures.email, email));
      expect(suppression?.firstFailedAt).toEqual(day(2));
      expect((await runAt(day(3))).exited).toBe(1);
      expect((await runAt(day(7))).sent).toBe(0);
      expect(mailer.sent).toHaveLength(1);
      expect((await enrollmentFor(email))?.exitReason).toBe(LifecycleExitReason.SUPPRESSED);
    }
  });

  it("leaves a recipient eligible when a report names two different lifecycle sends", async () => {
    const email = EXTRA.signupConflictingReport;
    await seedSignup(email);
    const mailer = recordingTransport();
    const runAt = (now: Date) => runLifecycle({
      now, settings: live, logger, signupOnly: true, dryRun: false,
      onlyEmails: [email], transport: mailer.transport,
    });
    expect((await runAt(day(1))).sent).toBe(1);
    expect((await runAt(day(3))).sent).toBe(1);
    expect(await recordLifecycleDeliveryReport({
      envelopeMessageId: mailer.sent[0]?.messageId,
      messageId: mailer.sent[1]?.messageId,
      failures: [{ recipient: email, reason: SignupBounceReason.MAILBOX_FULL }],
    }, day(4), "sender@example.com", logger)).toBe(0);
    expect((await runAt(day(7))).sent).toBe(1);
  });

  it("keeps lifecycle recipients eligible after an explicit sender block", async () => {
    const email = EXTRA.signupSenderBlocked;
    await seedSignup(email);
    const mailer = recordingTransport();
    const runAt = (now: Date) => runLifecycle({
      now, settings: live, logger, signupOnly: true, dryRun: false,
      onlyEmails: [email], transport: mailer.transport,
    });

    expect((await runAt(day(1))).sent).toBe(1);
    const messageId = mailer.sent[0]?.messageId;
    expect(await recordLifecycleDeliveryReport({
      messageId,
      failures: [{
        recipient: email,
        reason: SignupBounceReason.POLICY,
        policy: { status: "5.7.1", block: "S3150" },
      }],
    }, day(2), "sender@example.com", logger)).toBe(0);
    const [send] = await db.select({ failedAt: lifecycleSends.deliveryFailedAt })
      .from(lifecycleSends).where(eq(lifecycleSends.email, email));
    expect(send?.failedAt).toBeNull();
    expect((await runAt(day(3))).sent).toBe(1);
  });

  it("uses the signup language, sends on days 1, 3 and 7, and claims concurrent steps once", async () => {
    const email = EXTRA.signupSequence;
    const userId = await seedSignup(email);
    await makeChat(userId);
    const mailer = recordingTransport();
    const settings = { ...live, maxSendsPerRun: 1 };
    const run = (now: Date) => runLifecycle({
      now, settings, logger, signupOnly: true, dryRun: false,
      transport: mailer.transport, onlyEmails: [email],
    });
    await run(day(0));
    expect(mailer.sent).toHaveLength(0);
    await Promise.all([run(day(1)), run(day(1))]);
    const { t: de } = scopedTranslation.scopedT("de-DE");
    expect(mailer.sent.map((mail) => mail.subject)).toEqual([
      de("emails.signupDay1.subject"),
    ]);
    expect(mailer.sent[0].locale).toBe("de-DE");
    expect(mailer.sent[0].signup).toBe(true);
    expect(mailer.sent[0].unsubscribeUrl).toContain("/de-DE/story/newsletter/unsubscribe/");
    expect((await enrollmentFor(email))?.nextDueAt).toEqual(day(3));

    await run(day(2));
    expect(mailer.sent).toHaveLength(1);
    await run(day(3));
    await run(day(6));
    expect(mailer.sent).toHaveLength(2);
    await run(day(7));
    await run(day(7));
    expect(mailer.sent.map((mail) => mail.subject)).toEqual([
      de("emails.signupDay1.subject"),
      de("emails.signupDay3.subject"),
      de("emails.signupDay7.subject"),
    ]);
    // The CTA names the mail for click tracking.
    expect(mailer.sent[0].html).toMatch(/utm_campaign(=|%3D)signup-day-1/);
    expect((await enrollmentFor(email))?.status).toBe(LifecycleEnrollmentStatus.COMPLETED);

    const newAddress = addr("new-address");
    await db.update(users).set({email: newAddress }).where(eq(users.id, userId));
    await runLifecycle({
      now: day(1), settings, logger, signupOnly: true, dryRun: false,
      transport: mailer.transport, onlyEmails: [newAddress],
    });
    expect(await enrollmentFor(newAddress)).toBeUndefined();
    expect(mailer.sent).toHaveLength(3);
  });

  it("includes confirmed Microsoft addresses, excludes suppressed signups, and stops on payment", async () => {
    const userId = await seedSignup(EXTRA.signupPays);
    await seedSignup(EXTRA.signupUnverified, false);
    await makeNewsletter(EXTRA.signupUnverified, NewsletterSubscriptionStatus.SUBSCRIBED, true);
    await seedSignup(EXTRA.signupMicrosoft);
    await seedSignup(EXTRA.signupDnc);
    await db.insert(systemMailboxSuppressionRules).values({ digest: dncDigest });
    const mailer = recordingTransport();
    const run = (now: Date) => runLifecycle({
      now, settings: live, logger, signupOnly: true, dryRun: false,
      transport: mailer.transport,
      onlyEmails: [EXTRA.signupPays, EXTRA.signupUnverified, EXTRA.signupMicrosoft, EXTRA.signupDnc, E.paid, E.nlConfirmed],
    });

    await run(day(1));
    expect(mailer.sent.map((mail) => mail.to).toSorted()).toEqual(
      [EXTRA.signupPays, EXTRA.signupMicrosoft].toSorted(),
    );
    await db.insert(paymentTransactions).values({
      userId, amount: "5.00", currency: "EUR", status: PaymentStatus.REFUNDED,
    });
    await run(day(3));
    await run(day(7));
    expect(mailer.sent.filter((mail) => mail.to === EXTRA.signupPays)).toHaveLength(1);
    expect(mailer.sent.filter((mail) => mail.to === EXTRA.signupMicrosoft)).toHaveLength(3);
    expect((await enrollmentFor(EXTRA.signupPays))?.exitReason).toBe(LifecycleExitReason.GOAL_MET);
  });

  it("retains the claim when SMTP delivery is uncertain", async () => {
    const email = EXTRA.signupFailed;
    await seedSignup(email);
    const mailer = recordingTransport(email);
    const run = () => runLifecycle({
      now: day(1), settings: live, logger, signupOnly: true, dryRun: false,
      transport: mailer.transport, onlyEmails: [email],
    });
    expect((await run()).failed).toBe(1);
    expect((await run()).failed).toBe(0);
    const enrollment = await enrollmentFor(email);
    expect(enrollment?.exitReason).toBe(LifecycleExitReason.SEND_FAILED);
    const claims = await db.select().from(lifecycleSends).where(eq(lifecycleSends.email, email));
    expect(claims).toHaveLength(1);
  });

  it("never-chatted signups get first-chat help in the series and no FIRST_CHAT repeat afterwards", async () => {
    const email = EXTRA.signupNeverChatted;
    await seedSignup(email);
    const mailer = recordingTransport();
    const signupRun = (now: Date) => runLifecycle({
      now, settings: live, logger, signupOnly: true, dryRun: false,
      transport: mailer.transport, onlyEmails: [email],
    });
    await signupRun(day(0));
    await signupRun(day(1));
    await signupRun(day(3));
    await signupRun(day(7));
    const { t: de } = scopedTranslation.scopedT("de-DE");
    expect(mailer.sent.map((mail) => mail.subject)).toEqual([
      de("emails.firstChatPrompts.subject"),
      de("emails.firstChatSkills.subject"),
      de("emails.signupDay7.subject"),
    ]);
    // The full run still skips FIRST_CHAT after the signup series.
    await runLifecycle({
      now: day(9), settings: live, logger, dryRun: false,
      transport: mailer.transport, onlyEmails: [email],
    });
    const rows = await db
      .select({ journey: lifecycleEnrollments.journey })
      .from(lifecycleEnrollments)
      .where(eq(lifecycleEnrollments.email, email));
    expect(rows.map((row) => row.journey)).toEqual([LifecycleJourney.UNPAID_SIGNUP]);
    expect(mailer.sent).toHaveLength(3);
  });

  it("shares the send budget by original due time and still sends transactional notices", async () => {
    const signup = addr("queue-signup");
    const firstChat = addr("queue-first-chat");
    const billing = addr("queue-billing");
    await seedSignup(signup);
    const firstChatId = await makeUser(firstChat);
    const billingId = await makeUser(billing);
    await db.update(users)
      .set({ createdAt: day(-8) })
      .where(eq(users.id, firstChatId));
    const now = new Date(day(1).getTime() + 3 * HOUR);
    await db.insert(lifecycleEnrollments).values({
      email: firstChat,
      userId: firstChatId,
      locale: defaultLocale,
      journey: LifecycleJourney.FIRST_CHAT,
      firstDueAt: day(-1),
      nextDueAt: now,
    });
    await db.insert(subscriptions).values({
      userId: billingId,
      provider: PaymentProvider.WHOP,
      status: SubscriptionStatus.PAST_DUE,
      planId: SubscriptionPlan.SUBSCRIPTION,
      paymentFailedAt: day(1),
      gracePeriodEndsAt: day(7),
    });

    const mailer = recordingTransport();
    const error = vi.spyOn(logger, "error");
    try {
      const result = await runLifecycle({
        now,
        settings: { ...live, maxSendsPerRun: 1 },
        logger,
        dryRun: false,
        transport: mailer.transport,
        onlyEmails: [signup, firstChat, billing],
      });

      expect(result.sent).toBe(2);
      expect(mailer.sent.map((mail) => mail.to)).toEqual([firstChat, billing]);
      expect((await enrollmentFor(signup))?.nextStep).toBe(0);
      expect(error).toHaveBeenCalledWith(
        "[Lifecycle] Due steps are waiting past the alert window",
        expect.objectContaining({
          signupOnly: true,
          refusalDetail: expect.objectContaining({ waiting: 1 }),
        }),
      );
    } finally {
      error.mockRestore();
    }
  });

  it("exits a step held back past the enroll window instead of sending it late", async () => {
    const email = EXTRA.staleJourney;
    const userId = await makeUser(email);
    await makeChat(userId, new Date(NOW.getTime() - 40 * 24 * HOUR));
    await db.insert(lifecycleEnrollments).values({
      email,
      journey: LifecycleJourney.WIN_BACK,
      userId,
      locale: defaultLocale,
      nextDueAt: new Date(NOW.getTime() - 20 * 24 * HOUR),
      fromBackfill: false,
    });
    const mailer = recordingTransport();
    const result = await advanceDue({
      now: NOW, settings: live, logger,
      transport: mailer.transport, onlyEmails: [email],
    });
    expect(result.exited).toBe(1);
    expect(mailer.sent).toHaveLength(0);
    expect((await enrollmentFor(email))?.exitReason).toBe(LifecycleExitReason.INELIGIBLE);
  });
});

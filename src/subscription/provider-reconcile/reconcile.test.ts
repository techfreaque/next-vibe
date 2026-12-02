/**
 * Subscription reconcile (real DB): plans that stayed active past their end
 * date are re-read from the provider (mocked API answers) and applied through
 * the webhook handlers. Covers a Stripe plan whose ending webhook never
 * arrived (prod user 6c39a9b7), Whop, dry run, plans that are not overdue and
 * failed lookups.
 */

import { eq } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EmailSendingRepository } from "../../messenger/providers/email/smtp-client/email-sending/repository";
import { PaymentProvider } from "../../payment/enum";
import { whopMembershipStateEvent } from "../../payment/providers/whop/events";
import { subscriptions } from "../db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../enum";
import { scopedTranslation } from "./i18n";
import {
  type ProviderSubscriptionState,
  SubscriptionReconcileRepository,
  type SubscriptionStateFetcher,
  type SubscriptionStateLookup,
} from "./repository";

const locale = "en-US";
const logger = createEndpointLogger(false, locale);
const { t } = scopedTranslation.scopedT(locale);
const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date("2026-12-02T06:00:00.000Z");
const input = { graceHours: 24, limit: 200, dryRun: false };

afterEach(() => {
  vi.restoreAllMocks();
});

function ok(state: ProviderSubscriptionState): SubscriptionStateLookup {
  return { ok: true, state };
}

function stubMail(): void {
  vi.spyOn(EmailSendingRepository, "sendEmail").mockImplementation(
    async () =>
      success({
        result: {
          messageId: "stub",
          accountId: "stub",
          accountName: "stub",
          accepted: [],
          rejected: [],
          response: "",
        },
      }),
  );
}

async function withUser(run: (userId: string) => Promise<void>): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `sub-reconcile-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  try {
    await run(userId);
  } finally {
    await deleteTestUser(userId);
  }
}

async function plan(
  userId: string,
  values: {
    provider: typeof PaymentProvider.STRIPE | typeof PaymentProvider.WHOP;
    providerSubscriptionId: string;
    periodEnd: Date;
    cancelAt?: Date;
  },
): Promise<void> {
  await db.insert(subscriptions).values({
    userId,
    planId: SubscriptionPlan.SUBSCRIPTION,
    billingInterval: BillingInterval.MONTHLY,
    status: SubscriptionStatus.ACTIVE,
    provider: values.provider,
    providerSubscriptionId: values.providerSubscriptionId,
    currentPeriodStart: new Date(values.periodEnd.getTime() - 30 * DAY_MS),
    currentPeriodEnd: values.periodEnd,
    cancelAtPeriodEnd: values.cancelAt !== undefined,
    cancelAt: values.cancelAt ?? null,
  });
}

async function row(userId: string): Promise<typeof subscriptions.$inferSelect> {
  const [found] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  if (!found) {
    throw new Error("subscription row missing");
  }
  return found;
}

/** The provider says canceled (Stripe deletion event / Whop canceled membership). */
function endedFetcher(calls: string[]): SubscriptionStateFetcher {
  return async (provider, id, suffix) => {
    calls.push(id);
    if (provider === PaymentProvider.WHOP) {
      return ok({
        event: whopMembershipStateEvent(
          { id, status: "canceled", cancel_at_period_end: false },
          `reconcile_whop_${id}_canceled_${suffix}`,
        ),
        providerStatus: "canceled",
        ended: true,
        periodEndMs: null,
      });
    }
    return ok({
      event: {
        id: `reconcile_stripe_${id}_canceled_${suffix}`,
        type: "customer.subscription.deleted",
        data: { id, status: "canceled" },
      },
      providerStatus: "canceled",
      ended: true,
      periodEndMs: null,
    });
  };
}

describe("subscription reconcile", () => {
  it("ends a Stripe plan whose deletion webhook never arrived", async () => {
    stubMail();
    await withUser(async (userId) => {
      const subId = `sub_${crypto.randomUUID()}`;
      const cancelDate = new Date(now.getTime() - 4 * DAY_MS);
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd: cancelDate,
        cancelAt: cancelDate,
      });
      const calls: string[] = [];
      const result = await SubscriptionReconcileRepository.reconcile(
        input,
        logger,
        locale,
        t,
        now,
        endedFetcher(calls),
      );
      expect(result.success).toBe(true);
      expect(calls).toContain(subId);
      const after = await row(userId);
      expect(after.status).toBe(SubscriptionStatus.CANCELED);
      expect(after.endedAt?.getTime()).toBe(cancelDate.getTime());

      // A rerun finds nothing left to do for this plan.
      const callsAgain: string[] = [];
      await SubscriptionReconcileRepository.reconcile(
        input,
        logger,
        locale,
        t,
        now,
        endedFetcher(callsAgain),
      );
      expect(callsAgain).not.toContain(subId);
      expect((await row(userId)).endedAt?.getTime()).toBe(cancelDate.getTime());
    });
  });

  it("applies the same provider answer once per day (event id idempotency)", async () => {
    stubMail();
    await withUser(async (userId) => {
      const subId = `sub_${crypto.randomUUID()}`;
      const end = new Date(now.getTime() - 3 * DAY_MS);
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd: end,
      });
      const events: string[] = [];
      const fetcher: SubscriptionStateFetcher = async (_p, id, suffix) => {
        const event = {
          id: `reconcile_stripe_${id}_canceled_${suffix}`,
          type: "customer.subscription.deleted",
          data: { id, status: "canceled" },
        };
        events.push(event.id);
        return ok({
          event,
          providerStatus: "canceled",
          ended: true,
          periodEndMs: null,
        });
      };
      await SubscriptionReconcileRepository.reconcile(input, logger, locale, t, now, fetcher);
      // Re-open the row as active: the processed event id must not run again.
      await db
        .update(subscriptions)
        .set({ status: SubscriptionStatus.ACTIVE, endedAt: null })
        .where(eq(subscriptions.userId, userId));
      await SubscriptionReconcileRepository.reconcile(input, logger, locale, t, now, fetcher);
      expect(events.filter((id) => id.includes(subId))).toHaveLength(2);
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
  });

  it("dry run looks up the provider but changes nothing", async () => {
    stubMail();
    await withUser(async (userId) => {
      const subId = `sub_${crypto.randomUUID()}`;
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd: new Date(now.getTime() - 5 * DAY_MS),
      });
      const calls: string[] = [];
      const result = await SubscriptionReconcileRepository.reconcile(
        { ...input, dryRun: true },
        logger,
        locale,
        t,
        now,
        endedFetcher(calls),
      );
      expect(result.success && result.data.dryRunApplied).toBe(true);
      expect(calls).toContain(subId);
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
  });

  it("ends a Whop plan the membership API reports canceled", async () => {
    stubMail();
    await withUser(async (userId) => {
      const subId = `mem_${crypto.randomUUID()}`;
      await plan(userId, {
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: subId,
        periodEnd: new Date(now.getTime() - 2 * DAY_MS),
      });
      await SubscriptionReconcileRepository.reconcile(
        input,
        logger,
        locale,
        t,
        now,
        endedFetcher([]),
      );
      expect((await row(userId)).status).toBe(SubscriptionStatus.CANCELED);
    });
  });

  it("moves a Whop plan's period when the provider says it renewed", async () => {
    stubMail();
    await withUser(async (userId) => {
      const subId = `mem_${crypto.randomUUID()}`;
      await plan(userId, {
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: subId,
        periodEnd: new Date(now.getTime() - 2 * DAY_MS),
      });
      const newStart = new Date(now.getTime() - DAY_MS);
      const newEnd = new Date(now.getTime() + 29 * DAY_MS);
      const fetcher: SubscriptionStateFetcher = async (_p, id, suffix) =>
        ok({
          event: whopMembershipStateEvent(
            {
              id,
              status: "active",
              cancel_at_period_end: false,
              current_period_start: newStart.toISOString(),
              current_period_end: newEnd.toISOString(),
            },
            `reconcile_whop_${id}_active_${suffix}`,
          ),
          providerStatus: "active",
          ended: false,
          periodEndMs: newEnd.getTime(),
        });
      await SubscriptionReconcileRepository.reconcile(input, logger, locale, t, now, fetcher);
      const after = await row(userId);
      expect(after.status).toBe(SubscriptionStatus.ACTIVE);
      expect(after.currentPeriodEnd?.getTime()).toBe(newEnd.getTime());
    });
  });

  it("skips plans that are not overdue and counts failed lookups", async () => {
    stubMail();
    await withUser(async (userId) => {
      const fresh = `sub_${crypto.randomUUID()}`;
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: fresh,
        // Ended 2 h ago: inside the 24 h grace the renewal webhook may still land.
        periodEnd: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      });
      const calls: string[] = [];
      await SubscriptionReconcileRepository.reconcile(input, logger, locale, t, now, endedFetcher(calls));
      expect(calls).not.toContain(fresh);
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
    await withUser(async (userId) => {
      const subId = `sub_${crypto.randomUUID()}`;
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd: new Date(now.getTime() - 3 * DAY_MS),
      });
      const result = await SubscriptionReconcileRepository.reconcile(
        input,
        logger,
        locale,
        t,
        now,
        async () =>
          ({ ok: false, error: "provider down" }),
      );
      expect(result.success && result.data.failedCount).toBeGreaterThanOrEqual(1);
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
  });
});

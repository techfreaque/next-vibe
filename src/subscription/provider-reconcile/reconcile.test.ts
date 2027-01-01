/**
 * Subscription reconcile (real DB): plans that stayed active past their end
 * date are re-read from the provider (mocked API answers) and applied through
 * the webhook handlers. Covers a Stripe plan whose ending webhook never
 * arrived, Whop, dry run, plans that are not overdue and
 * failed lookups.
 */

import { setSystemTime } from "bun:test";
import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";

import { scopedTranslation as purchaseTranslation } from "../../credits/purchase/i18n";
import { CreditPurchaseRepository } from "../../credits/purchase/repository";
import { EmailSendingRepository } from "../../messenger/providers/email/smtp-client/email-sending/repository";
import { paymentRefunds, paymentTransactions } from "../../payment/db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../../payment/enum";
import { paymentEnv } from "../../payment/env";
import { StripeProvider } from "../../payment/providers/stripe/repository";
import { whopMembershipStateEvent } from "../../payment/providers/whop/events";
import { ProductIds } from "../../products/repository-client";
import { WhopProvider } from "../../payment/providers/whop/repository";
import { subscriptions } from "../db";
import {
  BillingInterval,
  CancellationSource,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../enum";
import { subscriptionProviderSwitches } from "../provider-switch/db";
import {
  OldPlanCancelMode,
  SwitchCarryOver,
  SwitchStatus,
} from "../provider-switch/enum";
import { SubscriptionRepository } from "../repository";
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
const originalPause = paymentEnv.STRIPE_CHECKOUT_PAUSED;

afterEach(() => {
  setSystemTime();
  paymentEnv.STRIPE_CHECKOUT_PAUSED = originalPause;
  vi.restoreAllMocks();
});

function stubActiveStripe(options: {
  periodEnd: Date;
  cancelAt?: Date;
  invoice?: "old" | "renewal" | "unavailable";
}): string[] {
  const invoiceReads: string[] = [];
  const periodEnd = options.periodEnd.getTime() / 1000;
  const periodStart = periodEnd - (30 * DAY_MS) / 1000;
  const stripe = new Stripe("sk_test_reconcile_fixture", {
    maxNetworkRetries: 0,
    httpClient: Stripe.createFetchHttpClient(
      Object.assign(
        async (url: string | Request | URL, init?: RequestInit) => {
          expect(init?.method).toBe("GET");
          const path = new URL(String(url));
          if (path.pathname === "/v1/invoices") {
            const status = path.searchParams.get("status");
            if (status !== "paid") {
              return Response.json({
                object: "list",
                data: [],
                has_more: false,
              });
            }
            invoiceReads.push(path.search);
            if (options.invoice === "unavailable") {
              return Response.json(
                { error: { message: "Unavailable" } },
                { status: 503 },
              );
            }
            const renewed = options.invoice === "renewal";
            return Response.json({
              object: "list",
              has_more: false,
              data: options.invoice
                ? [
                    {
                      id: "in_fixture",
                      lines: {
                        has_more: false,
                        data: [
                          {
                            period: {
                              start: renewed ? periodEnd : periodStart,
                              end: renewed
                                ? periodEnd + (30 * DAY_MS) / 1000
                                : periodEnd,
                            },
                            parent: {
                              subscription_item_details: {
                                proration: false,
                                subscription_item: "si_fixture",
                              },
                            },
                          },
                        ],
                      },
                    },
                  ]
                : [],
            });
          }
          return Response.json({
            id: path.pathname.split("/").at(-1),
            object: "subscription",
            status: "active",
            cancel_at: options.cancelAt
              ? options.cancelAt.getTime() / 1000
              : null,
            cancel_at_period_end: false,
            items: {
              data: [
                {
                  id: "si_fixture",
                  current_period_start: periodStart,
                  current_period_end: periodEnd,
                  price: { metadata: {} },
                },
              ],
            },
          });
        },
        { preconnect: (): undefined => undefined },
      ),
    ),
  });
  vi.spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
  return invoiceReads;
}

function ok(state: ProviderSubscriptionState): SubscriptionStateLookup {
  return { ok: true, state };
}

function stubMail(): void {
  vi.spyOn(EmailSendingRepository, "sendEmail").mockImplementation(async () =>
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

async function withUser(
  run: (userId: string, leadId: string) => Promise<void>,
): Promise<void> {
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
    await run(userId, created.data.user.leadId);
  } finally {
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
  }
}

/**
 * Reconcile only this test's account: the job reads every overdue plan, so two
 * runs of this file on one database changed and counted each other's rows.
 */
function reconcileUser(
  userId: string,
  data: typeof input,
  at?: Date,
  fetchState?: SubscriptionStateFetcher,
): ReturnType<typeof SubscriptionReconcileRepository.reconcile> {
  return SubscriptionReconcileRepository.reconcile(
    data,
    logger,
    locale,
    t,
    at,
    fetchState,
    userId,
  );
}

async function plan(
  userId: string,
  values: {
    provider: typeof PaymentProvider.STRIPE | typeof PaymentProvider.WHOP;
    providerSubscriptionId: string;
    periodEnd: Date;
    cancelAt?: Date;
    status?:
      | typeof SubscriptionStatus.ACTIVE
      | typeof SubscriptionStatus.TRIALING;
  },
): Promise<void> {
  await db.insert(subscriptions).values({
    userId,
    planId: SubscriptionPlan.SUBSCRIPTION,
    billingInterval: BillingInterval.MONTHLY,
    status: values.status ?? SubscriptionStatus.ACTIVE,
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

/** A Whop plan that renews until our cancel call reaches it. */
function whopPlan(
  id: string,
  state: { renews: boolean; refuses?: boolean },
): { fetchState: SubscriptionStateFetcher; cancels: boolean[] } {
  const cancels: boolean[] = [];
  vi.spyOn(WhopProvider.prototype, "cancelSubscription").mockImplementation(
    async (...[membershipId, , , atPeriodEnd]) => {
      expect(membershipId).toBe(id);
      cancels.push(atPeriodEnd);
      if (state.refuses) {
        return fail({
          message: t("post.errors.server.description"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      state.renews = false;
      return success();
    },
  );
  return {
    cancels,
    fetchState: async (...[, , suffix]) =>
      ok({
        event: whopMembershipStateEvent(
          { id, status: "active", cancel_at_period_end: !state.renews },
          `reconcile_whop_${id}_active_${suffix}`,
        ),
        providerStatus: "active",
        ended: false,
        periodEndMs: null,
      }),
  };
}

describe("plans we stopped that the provider never heard about", () => {
  const periodEnd = new Date(now.getTime() + 20 * DAY_MS);

  it.each([true, false])(
    "stops the old plan of a switch cut off before the call (still renews: %p)",
    async (renews) => {
      await withUser(async (userId) => {
        const oldId = `mem_${crypto.randomUUID()}`;
        const { fetchState, cancels } = whopPlan(oldId, { renews });
        await db.insert(subscriptionProviderSwitches).values({
          userId,
          fromProvider: PaymentProvider.WHOP,
          fromSubscriptionId: oldId,
          toProvider: PaymentProvider.WHOP,
          carryOver: SwitchCarryOver.EXTEND_FIRST_PERIOD,
          billingStartAt: now,
          status: SwitchStatus.CANCEL_FAILED,
          cancelMode: OldPlanCancelMode.AT_PERIOD_END,
          completedAt: now,
          updatedAt: now,
        });

        // The checkout that stored it may still be running.
        await reconcileUser(userId, input, now, fetchState);
        expect(cancels).toEqual([]);

        const later = new Date(now.getTime() + 60 * 60 * 1000);
        await reconcileUser(userId, input, later, fetchState);
        await reconcileUser(userId, input, later, fetchState);
        expect(cancels).toEqual(renews ? [true] : []);
        const [stored] = await db
          .select({ status: subscriptionProviderSwitches.status })
          .from(subscriptionProviderSwitches)
          .where(eq(subscriptionProviderSwitches.userId, userId));
        expect(stored?.status).toBe(SwitchStatus.COMPLETED);
      });
    },
  );

  it.each(["disputed", "refunded"])("keeps trying a %s plan the provider refused to end, as an error", async (reversal) => {
    await withUser(async (userId) => {
      const id = `mem_${crypto.randomUUID()}`;
      const state = { renews: true, refuses: true };
      const { cancels } = whopPlan(id, state);
      const fetchState: SubscriptionStateFetcher = async (...[, , suffix]) =>
        ok({
          event: whopMembershipStateEvent(
            { id, status: state.renews ? "active" : "canceled" },
            `reconcile_whop_${id}_${suffix}`,
          ),
          providerStatus: state.renews ? "active" : "canceled",
          ended: !state.renews,
          periodEndMs: null,
        });
      await plan(userId, {
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: id,
        periodEnd,
      });
      await db
        .update(subscriptions)
        .set({
          status: SubscriptionStatus.CANCELED,
          endedAt: now,
          cancellationTrigger:
            reversal === "disputed" ? CancellationTrigger.PAYMENT_DISPUTED : null,
        })
        .where(eq(subscriptions.userId, userId));
      if (reversal === "refunded") {
        const money = { userId, amount: "8.00", currency: "USD" } as const;
        const [payment] = await db
          .insert(paymentTransactions)
          .values({
            ...money,
            provider: PaymentProvider.WHOP,
            mode: CheckoutMode.SUBSCRIPTION,
            status: PaymentStatus.REFUNDED,
            metadata: { type: "subscription", subscriptionId: id },
          })
          .returning({ id: paymentTransactions.id });
        await db.insert(paymentRefunds).values({
          ...money,
          transactionId: payment?.id ?? "",
          status: RefundStatus.SUCCEEDED,
          providerRefundId: `rf_${id}`,
        });
      }

      const error = vi
        .spyOn(logger, "error")
        .mockImplementation(() => undefined);
      const refused = await reconcileUser(userId, input, now, fetchState);
      expect(refused.success && refused.data.failedCount).toBe(1);
      expect(error).toHaveBeenCalledWith(
        "A plan we stopped still renews and could not be stopped",
        expect.objectContaining({ subscriptionId: id, kind: "reversal" }),
      );
      state.refuses = false;
      await reconcileUser(userId, input, now, fetchState);
      await reconcileUser(userId, input, now, fetchState);
      expect(cancels).toEqual([false, false]);
    });
  });

  it("carries out a customer's cancellation cut off before the call, and leaves a kept plan alone", async () => {
    stubMail();
    await withUser(async (userId) => {
      const id = `mem_${crypto.randomUUID()}`;
      const { fetchState, cancels } = whopPlan(id, { renews: true });
      await plan(userId, {
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: id,
        periodEnd,
      });
      const requested = {
        cancellationTrigger: CancellationTrigger.CUSTOMER_REQUEST,
        cancellationSource: CancellationSource.IN_APP,
      };
      await db
        .update(subscriptions)
        .set({ ...requested, cancellationAlertedAt: now })
        .where(eq(subscriptions.userId, userId));
      await reconcileUser(userId, input, now, fetchState);
      expect(cancels).toEqual([]);

      await db
        .update(subscriptions)
        .set({ cancellationAlertedAt: null })
        .where(eq(subscriptions.userId, userId));
      await reconcileUser(userId, { ...input, dryRun: true }, now, fetchState);
      expect(cancels).toEqual([]);
      await reconcileUser(userId, input, now, fetchState);
      await reconcileUser(userId, input, now, fetchState);
      expect(cancels).toEqual([true]);
      expect(await row(userId)).toMatchObject({
        status: SubscriptionStatus.ACTIVE,
        cancelAtPeriodEnd: true,
        cancelAt: periodEnd,
      });
    });
  });
});

describe("subscription reconcile", () => {
  it("previews and applies a paused Stripe lapse once, with grace from the missed renewal", async () => {
    paymentEnv.STRIPE_CHECKOUT_PAUSED = "true";
    await withUser(async (userId) => {
      const periodEnd = new Date(now.getTime() - 3 * DAY_MS);
      const subId = `sub_${crypto.randomUUID()}`;
      const invoiceReads = stubActiveStripe({ periodEnd, invoice: "old" });
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd,
      });

      const preview = await reconcileUser(
        userId,
        { ...input, dryRun: true },
        now,
      );
      expect(preview.success && preview.data).toMatchObject({
        endedCount: 0,
        updatedCount: 1,
        failedCount: 0,
      });
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);

      const results = await Promise.all([
        reconcileUser(userId, input, now),
        reconcileUser(userId, input, now),
      ]);
      expect(
        results.filter(
          (result) => result.success && result.data.updatedCount === 1,
        ),
      ).toHaveLength(1);
      expect(
        results.every(
          (result) => result.success && result.data.failedCount === 0,
        ),
      ).toBe(true);
      const lapsed = await row(userId);
      expect(lapsed.status).toBe(SubscriptionStatus.PAST_DUE);
      expect(lapsed.paymentFailedAt).toEqual(periodEnd);
      expect(lapsed.gracePeriodEndsAt).toEqual(
        new Date(periodEnd.getTime() + 7 * DAY_MS),
      );
      expect(
        invoiceReads.some((query) => query.includes(`subscription=${subId}`)),
      ).toBe(true);

      setSystemTime(now);
      await SubscriptionRepository.handleSubscriptionUpdated(subId, logger);
      const read = await SubscriptionRepository.getSubscription(
        userId,
        logger,
        locale,
      );
      expect(read.success && read.data.status).toBe(
        SubscriptionStatus.PAST_DUE,
      );
      await reconcileUser(userId, input, new Date(now.getTime() + DAY_MS));
      expect(await row(userId)).toEqual(lapsed);
    });
  });

  it("ends an expired Stripe cancel_at locally even when cancel_at_period_end is false", async () => {
    paymentEnv.STRIPE_CHECKOUT_PAUSED = "true";
    stubMail();
    await withUser(async (userId) => {
      const cancelAt = new Date(now.getTime() - 2 * DAY_MS);
      const periodEnd = new Date(now.getTime() + 2 * DAY_MS);
      const subId = `sub_${crypto.randomUUID()}`;
      const invoiceReads = stubActiveStripe({ periodEnd, cancelAt });
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: subId,
        periodEnd,
        cancelAt,
      });
      await db
        .update(subscriptions)
        .set({ cancelAtPeriodEnd: false })
        .where(eq(subscriptions.userId, userId));

      const result = await reconcileUser(userId, input, now);
      expect(result.success && result.data).toMatchObject({
        endedCount: 1,
        updatedCount: 1,
        failedCount: 0,
      });
      const ended = await row(userId);
      expect(ended.status).toBe(SubscriptionStatus.CANCELED);
      expect(ended.endedAt).toEqual(cancelAt);
      expect(ended.gracePeriodEndsAt).toBeNull();
      expect(invoiceReads).toHaveLength(0);
      expect(EmailSendingRepository.sendEmail).not.toHaveBeenCalled();

      await SubscriptionRepository.handleSubscriptionUpdated(subId, logger);
      expect(await row(userId)).toEqual(ended);
    });
  });

  it("keeps a covering paid invoice or unverified lookup from lapsing a Stripe plan", async () => {
    await withUser(async (userId) => {
      const periodEnd = new Date(now.getTime() - 2 * DAY_MS);
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: `sub_${crypto.randomUUID()}`,
        periodEnd,
      });

      paymentEnv.STRIPE_CHECKOUT_PAUSED = "false";
      const offReads = stubActiveStripe({ periodEnd });
      await reconcileUser(userId, { ...input, dryRun: true }, now);
      expect(offReads).toHaveLength(0);

      paymentEnv.STRIPE_CHECKOUT_PAUSED = "true";
      const paidReads = stubActiveStripe({ periodEnd, invoice: "renewal" });
      const paid = await reconcileUser(userId, input, now);
      expect(paid.success && paid.data).toMatchObject({
        updatedCount: 0,
        failedCount: 0,
      });
      expect(paidReads).toHaveLength(1);
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);

      stubActiveStripe({ periodEnd, invoice: "unavailable" });
      const failed = await reconcileUser(userId, input, now);
      expect(failed.success && failed.data).toMatchObject({
        updatedCount: 0,
        failedCount: 1,
      });
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
  });

  it("refuses packs when reconciliation finds the missed renewal after grace expired", async () => {
    paymentEnv.STRIPE_CHECKOUT_PAUSED = "true";
    await withUser(async (userId, leadId) => {
      const reconcileAt = new Date(Math.floor(Date.now() / 1000) * 1000);
      const periodEnd = new Date(reconcileAt.getTime() - 9 * DAY_MS);
      stubActiveStripe({ periodEnd });
      await plan(userId, {
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: `sub_${crypto.randomUUID()}`,
        periodEnd,
        status: SubscriptionStatus.TRIALING,
      });

      const reconciled = await reconcileUser(userId, input, reconcileAt);
      expect(reconciled.success && reconciled.data.updatedCount).toBe(1);
      const lapsed = await row(userId);
      expect(lapsed.status).toBe(SubscriptionStatus.PAST_DUE);
      expect(lapsed.gracePeriodEndsAt).toEqual(
        new Date(periodEnd.getTime() + 7 * DAY_MS),
      );
      const checkout = await CreditPurchaseRepository.createCheckoutSession(
        {
          provider: PaymentProvider.NOWPAYMENTS,
          productId: ProductIds.CREDIT_PACK,
          quantity: 1,
          prefillPaymentEmail: true,
        },
        userId,
        leadId,
        locale,
        logger,
        purchaseTranslation.scopedT(locale).t,
      );
      expect(!checkout.success && checkout.errorType).toEqual(
        ErrorResponseTypes.FORBIDDEN,
      );
    });
  });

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
      const result = await reconcileUser(
        userId,
        input,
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
      await reconcileUser(userId, input, now, endedFetcher(callsAgain));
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
      await reconcileUser(userId, input, now, fetcher);
      // Re-open the row as active: the processed event id must not run again.
      await db
        .update(subscriptions)
        .set({ status: SubscriptionStatus.ACTIVE, endedAt: null })
        .where(eq(subscriptions.userId, userId));
      await reconcileUser(userId, input, now, fetcher);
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
      const result = await reconcileUser(
        userId,
        { ...input, dryRun: true },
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
      await reconcileUser(userId, input, now, endedFetcher([]));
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
      await reconcileUser(userId, input, now, fetcher);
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
      await reconcileUser(userId, input, now, endedFetcher(calls));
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
      const result = await reconcileUser(userId, input, now, async () => ({
        ok: false,
        error: "provider down",
      }));
      expect(result.success && result.data.failedCount).toBeGreaterThanOrEqual(
        1,
      );
      expect((await row(userId)).status).toBe(SubscriptionStatus.ACTIVE);
    });
  });
});

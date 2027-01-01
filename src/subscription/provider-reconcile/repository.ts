/**
 * Subscription Reconcile - Repository
 * Server-only.
 *
 * A missed ending webhook leaves a Stripe or Whop subscription "active" past
 * its cancel date (access is already treated as over by hasLivePlan, the
 * row just never says so). This re-reads such rows from the provider API and
 * runs the answer through the provider webhook path. A paused Stripe plan may
 * need a local transition because Stripe never emitted a renewal event.
 * The other direction, plans we stopped that the provider still renews, is
 * ./interrupted.ts.
 */

import "server-only";

import { and, asc, eq, inArray, isNotNull, lt, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { sendLostRenewalAdminMails } from "@/leads/growth/conversion-mail/renewal";

import { PaymentProvider, type PaymentProviderValue } from "../../payment/enum";
import { StripeProvider } from "../../payment/providers/stripe/repository";
import type { WebhookEvent } from "../../payment/providers/types";
import {
  getWhopMembership,
  type WhopMembership,
} from "../../payment/providers/whop/api";
import { whopMembershipStateEvent } from "../../payment/providers/whop/events";
import { PaymentRepository } from "../../payment/repository";
import { stripeCancellationDetails } from "../cancellation-details";
import { subscriptions } from "../db";
import { SubscriptionStatus } from "../enum";
import {
  type PausedStripeLapse,
  readPausedStripeLapse,
  STRIPE_PAYMENT_GRACE_HOURS,
} from "../paused-stripe";
import type {
  SubscriptionReconcileRequestOutput,
  SubscriptionReconcileResponseOutput,
} from "./definition";
import type { SubscriptionReconcileT } from "./i18n";

const HOUR_MS = 60 * 60 * 1000;

/** Rows our records still call live. */
export const LIVE_STATUSES = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.PAST_DUE,
];

export const RECONCILED_PROVIDERS = [
  PaymentProvider.STRIPE,
  PaymentProvider.WHOP,
];

/** The provider's current answer for one subscription, as a webhook event. */
export interface ProviderSubscriptionState {
  event: WebhookEvent;
  /** Provider-side status, kept in the idempotency key. */
  providerStatus: string;
  /** True when the provider says access is over. */
  ended: boolean;
  /** Provider period end (ms), when it reports one. */
  periodEndMs: number | null;
  /** Local transition when the Stripe clock has stopped. */
  pausedStripeLapse?: PausedStripeLapse;
  whopMembership?: WhopMembership;
}

/** Provider API access. Tests replace it; production uses the real APIs. */
export type SubscriptionStateLookup =
  | { ok: true; state: ProviderSubscriptionState }
  | { ok: false; error: string };

export type SubscriptionStateFetcher = (
  provider: typeof PaymentProviderValue,
  providerSubscriptionId: string,
  eventSuffix: string,
  logger: EndpointLogger,
  cutoff: Date,
  now: Date,
) => Promise<SubscriptionStateLookup>;

const WHOP_ENDED_STATUSES = ["canceled", "expired", "completed"];
const STRIPE_ENDED_STATUSES = ["canceled", "incomplete_expired"];

function failedLookup(error: string): SubscriptionStateLookup {
  return { ok: false, error };
}

export const fetchProviderSubscriptionState: SubscriptionStateFetcher = async (
  provider,
  providerSubscriptionId,
  eventSuffix,
  logger,
  cutoff,
  now,
) => {
  if (provider === PaymentProvider.WHOP) {
    const membership = await getWhopMembership(providerSubscriptionId);
    if (!membership.ok) {
      return failedLookup(membership.message);
    }
    const end = membership.data.current_period_end
      ? Date.parse(membership.data.current_period_end)
      : Number.NaN;
    return {
      ok: true,
      state: {
        event: whopMembershipStateEvent(
          membership.data,
          `reconcile_whop_${providerSubscriptionId}_${membership.data.status}_${eventSuffix}`,
        ),
        providerStatus: membership.data.status,
        ended: WHOP_ENDED_STATUSES.includes(membership.data.status),
        periodEndMs: Number.isFinite(end) ? end : null,
        whopMembership: membership.data,
      },
    };
  }
  const stripe = StripeProvider.getStripe();
  if (!stripe) {
    return failedLookup("Stripe is not configured");
  }
  try {
    const remote = await stripe.subscriptions.retrieve(providerSubscriptionId);
    const ended = STRIPE_ENDED_STATUSES.includes(remote.status);
    const itemEnd = remote.items.data[0]?.current_period_end;
    return {
      ok: true,
      state: {
        // Same event types the signed webhook delivers: an ended plan is a
        // deletion (reason, ended-at and churn alert run), anything else an
        // update (the handler re-reads and stores the full state).
        event: {
          id: `reconcile_stripe_${providerSubscriptionId}_${remote.status}_${eventSuffix}`,
          type: ended
            ? "customer.subscription.deleted"
            : "customer.subscription.updated",
          data: {
            id: remote.id,
            status: remote.status,
            cancel_at_period_end: remote.cancel_at_period_end,
            cancellation: stripeCancellationDetails(
              remote.cancellation_details,
            ),
          },
        },
        providerStatus: remote.status,
        ended,
        periodEndMs: itemEnd ? itemEnd * 1000 : null,
        pausedStripeLapse: await readPausedStripeLapse(
          stripe,
          remote,
          cutoff,
          now,
        ),
      },
    };
  } catch (error) {
    logger.error("Stripe subscription lookup failed", {
      subscriptionId: providerSubscriptionId,
      error: parseError(error),
    });
    return failedLookup(parseError(error).message);
  }
};

export class SubscriptionReconcileRepository {
  static async reconcile(
    data: SubscriptionReconcileRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: SubscriptionReconcileT,
    now: Date = new Date(),
    fetchState: SubscriptionStateFetcher = fetchProviderSubscriptionState,
    /** Only this account's plans; every account when unset. */
    onlyUserId?: string,
  ): Promise<ResponseType<SubscriptionReconcileResponseOutput>> {
    try {
      const cutoff = new Date(now.getTime() - data.graceHours * HOUR_MS);
      const rows = await db
        .select({
          id: subscriptions.id,
          userId: subscriptions.userId,
          provider: subscriptions.provider,
          status: subscriptions.status,
          providerSubscriptionId: subscriptions.providerSubscriptionId,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAt: subscriptions.cancelAt,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
          canceledAt: subscriptions.canceledAt,
        })
        .from(subscriptions)
        .where(
          and(
            inArray(subscriptions.provider, RECONCILED_PROVIDERS),
            inArray(subscriptions.status, LIVE_STATUSES),
            isNotNull(subscriptions.providerSubscriptionId),
            onlyUserId ? eq(subscriptions.userId, onlyUserId) : undefined,
            or(
              lt(subscriptions.cancelAt, cutoff),
              lt(subscriptions.currentPeriodEnd, cutoff),
            ),
          ),
        )
        .orderBy(asc(subscriptions.currentPeriodEnd))
        .limit(data.limit);

      // One event id per subscription, provider status and UTC day: a rerun
      // the same day is a no-op, the next day retries.
      const eventSuffix = now.toISOString().slice(0, 10);
      let endedCount = 0;
      let updatedCount = 0;
      let failedCount = 0;
      for (const row of rows) {
        if (!row.providerSubscriptionId) {
          continue;
        }
        const state = await fetchState(
          row.provider,
          row.providerSubscriptionId,
          eventSuffix,
          logger,
          cutoff,
          now,
        );
        if (!state.ok) {
          failedCount += 1;
          logger.error("Subscription reconcile lookup failed", {
            subscriptionId: row.providerSubscriptionId,
            provider: row.provider,
            error: state.error,
          });
          continue;
        }
        const lapse = state.state.pausedStripeLapse;
        if (lapse) {
          const canceled = lapse.status === SubscriptionStatus.CANCELED;
          if (
            !canceled &&
            (row.status === SubscriptionStatus.PAST_DUE ||
              (row.currentPeriodEnd &&
                row.currentPeriodEnd > lapse.effectiveAt))
          ) {
            continue;
          }
          const gracePeriodEndsAt = canceled
            ? null
            : new Date(
                lapse.effectiveAt.getTime() +
                  STRIPE_PAYMENT_GRACE_HOURS * HOUR_MS,
              );
          if (!data.dryRun) {
            const [updated] = await db
              .update(subscriptions)
              .set({
                status: lapse.status,
                ...(canceled
                  ? {
                      canceledAt: row.canceledAt ?? lapse.effectiveAt,
                      endedAt: lapse.effectiveAt,
                    }
                  : {
                      currentPeriodEnd: lapse.effectiveAt,
                      paymentFailedAt: lapse.effectiveAt,
                      gracePeriodEndsAt,
                    }),
                updatedAt: now,
              })
              .where(
                and(
                  eq(subscriptions.id, row.id),
                  eq(subscriptions.provider, PaymentProvider.STRIPE),
                  eq(
                    subscriptions.providerSubscriptionId,
                    row.providerSubscriptionId,
                  ),
                  eq(subscriptions.status, row.status),
                  eq(subscriptions.cancelAtPeriodEnd, row.cancelAtPeriodEnd),
                  sql`${subscriptions.currentPeriodEnd} IS NOT DISTINCT FROM ${row.currentPeriodEnd?.toISOString() ?? null}::timestamptz`,
                  sql`${subscriptions.cancelAt} IS NOT DISTINCT FROM ${row.cancelAt?.toISOString() ?? null}::timestamptz`,
                ),
              )
              .returning({ id: subscriptions.id });
            if (!updated) {
              continue;
            }
          }
          updatedCount += 1;
          if (canceled) {
            endedCount += 1;
          }
          logger.info("Paused Stripe subscription lapse reconciled locally", {
            subscriptionId: row.providerSubscriptionId,
            from: row.status,
            to: lapse.status,
            effectiveAt: lapse.effectiveAt.toISOString(),
            gracePeriodEndsAt: gracePeriodEndsAt?.toISOString(),
            dryRun: data.dryRun,
          });
          continue;
        }
        const movedPeriod =
          state.state.periodEndMs !== null &&
          state.state.periodEndMs !== row.currentPeriodEnd?.getTime();
        if (data.dryRun) {
          if (state.state.ended) {
            endedCount += 1;
          }
          if (state.state.ended || movedPeriod) {
            updatedCount += 1;
          }
          logger.info("Subscription reconcile (dry run)", {
            subscriptionId: row.providerSubscriptionId,
            provider: row.provider,
            from: row.status,
            providerStatus: state.state.providerStatus,
            movedPeriod,
          });
          continue;
        }
        if (
          state.state.whopMembership?.status === "active" &&
          row.userId &&
          row.currentPeriodEnd &&
          (state.state.periodEndMs ?? 0) > row.currentPeriodEnd.getTime()
        ) {
          const { recoverWhopPlannedRenewal } =
            await import("../planned-change");
          const recovered = await recoverWhopPlannedRenewal({
            membership: state.state.whopMembership,
            userId: row.userId,
            previousEnd: row.currentPeriodEnd,
            locale,
            logger,
          });
          if (!recovered.ok) {
            failedCount += 1;
            logger.error("Could not reconcile paid Whop plan change", {
              subscriptionId: row.providerSubscriptionId,
              error: recovered.message,
            });
            continue;
          }
        }
        const processed = await PaymentRepository.processVerifiedEvent(
          state.state.event,
          JSON.stringify(state.state.event),
          locale,
          logger,
          row.provider,
        );
        if (!processed.success) {
          failedCount += 1;
          continue;
        }
        const [after] = await db
          .select({
            status: subscriptions.status,
            currentPeriodEnd: subscriptions.currentPeriodEnd,
          })
          .from(subscriptions)
          .where(eq(subscriptions.id, row.id))
          .limit(1);
        const changed =
          after !== undefined &&
          (after.status !== row.status ||
            after.currentPeriodEnd?.getTime() !==
              row.currentPeriodEnd?.getTime());
        if (changed) {
          updatedCount += 1;
          if (after.status === SubscriptionStatus.CANCELED) {
            endedCount += 1;
          }
          logger.info("Subscription reconciled from provider", {
            subscriptionId: row.providerSubscriptionId,
            provider: row.provider,
            from: row.status,
            to: after.status,
          });
        }
      }
      const { finishInterruptedStops } = await import("./interrupted");
      const stops = await finishInterruptedStops(
        { now, dryRun: data.dryRun, onlyUserId, fetchState },
        logger,
        locale,
      );
      if (!data.dryRun) {
        await sendLostRenewalAdminMails(logger, now, onlyUserId);
      }
      return success({
        checkedCount: rows.length + stops.checked,
        endedCount: endedCount + stops.stopped,
        updatedCount: updatedCount + stops.stopped,
        failedCount: failedCount + stops.failed,
        dryRunApplied: data.dryRun,
      });
    } catch (error) {
      logger.error("Failed to reconcile subscriptions", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

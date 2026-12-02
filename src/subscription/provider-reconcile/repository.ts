/**
 * Subscription Reconcile - Repository
 * Server-only.
 *
 * A missed ending webhook leaves a Stripe or Whop subscription "active" past
 * its cancel date (access is already treated as over by hasLivePlan, the
 * row just never says so). This re-reads such rows from the provider API and
 * runs the answer through PaymentRepository.processVerifiedEvent, the exact
 * path of the provider webhook: no direct status overwrite here.
 */

import "server-only";

import { and, asc, eq, inArray, isNotNull, lt, or } from "drizzle-orm";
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

import { PaymentProvider, type PaymentProviderValue } from "../../payment/enum";
import { StripeProvider } from "../../payment/providers/stripe/repository";
import type { WebhookEvent } from "../../payment/providers/types";
import { getWhopMembership } from "../../payment/providers/whop/api";
import { whopMembershipStateEvent } from "../../payment/providers/whop/events";
import { PaymentRepository } from "../../payment/repository";
import { stripeCancellationDetails } from "../cancellation-details";
import { subscriptions } from "../db";
import { SubscriptionStatus } from "../enum";
import type {
  SubscriptionReconcileRequestOutput,
  SubscriptionReconcileResponseOutput,
} from "./definition";
import type { SubscriptionReconcileT } from "./i18n";

const HOUR_MS = 60 * 60 * 1000;

/** Rows our records still call live. */
const LIVE_STATUSES = [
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
  ): Promise<ResponseType<SubscriptionReconcileResponseOutput>> {
    try {
      const cutoff = new Date(now.getTime() - data.graceHours * HOUR_MS);
      const rows = await db
        .select({
          id: subscriptions.id,
          provider: subscriptions.provider,
          status: subscriptions.status,
          providerSubscriptionId: subscriptions.providerSubscriptionId,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
        })
        .from(subscriptions)
        .where(
          and(
            inArray(subscriptions.provider, RECONCILED_PROVIDERS),
            inArray(subscriptions.status, LIVE_STATUSES),
            isNotNull(subscriptions.providerSubscriptionId),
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
      return success({
        checkedCount: rows.length,
        endedCount,
        updatedCount,
        failedCount,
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

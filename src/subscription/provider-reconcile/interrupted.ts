/**
 * Plans we decided to stop whose provider never got the message: the process
 * died before the call, or the call failed. The provider is asked first, a
 * plan it still renews is stopped, and one that cannot be stopped is an error
 * on every run until it is.
 *
 * - Old plan after a switch or a renewed checkout: SwitchStatus.CANCEL_FAILED
 *   is stored with the new plan and cleared once the old one has stopped.
 * - A plan whose payment was disputed or refunded in full: ended here at once,
 *   whatever the provider answered.
 * - A customer's own cancellation: the reason is stored before the call and
 *   taken back when the provider refuses, so a stored one on a plan that still
 *   renews was cut off in between. Ends with the paid period.
 */

import "server-only";

import { and, eq, gt, inArray, isNotNull, isNull, lt, or } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { PaymentProviderValue } from "../../payment/enum";
import type { WebhookEvent } from "../../payment/providers/types";
import { terminationPaymentId } from "../admin/end-now/eligibility";
import { subscriptions } from "../db";
import {
  CancellationSource,
  CancellationTrigger,
  DISPUTE_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "../enum";
import { subscriptionProviderSwitches } from "../provider-switch/db";
import { OldPlanCancelMode, SwitchStatus } from "../provider-switch/enum";
import {
  LIVE_STATUSES,
  RECONCILED_PROVIDERS,
  type SubscriptionStateFetcher,
} from "./repository";

const MINUTE_MS = 60 * 1000;
/** The call itself is still running before that. */
const INTERRUPTED_AFTER_MS = 10 * MINUTE_MS;
/** A plan that kept renewing has charged again by then and shows up there. */
const REVERSED_LOOKBACK_MS = 35 * 24 * 60 * MINUTE_MS;

interface UnfinishedStop {
  provider: typeof PaymentProviderValue;
  providerSubscriptionId: string;
  /** Leaves the paid period running and only stops the renewal. */
  atPeriodEnd: boolean;
  kind: "switch" | "reversal" | "customer";
  stop: () => Promise<{ success: boolean }>;
  /** The provider had stopped it already: only our record is behind. */
  settle?: (event: WebhookEvent) => Promise<void>;
}

async function listUnfinishedStops(
  now: Date,
  logger: EndpointLogger,
  locale: CountryLanguage,
  onlyUserId: string | undefined,
): Promise<UnfinishedStop[]> {
  const { ProviderSwitchRepository } =
    await import("../provider-switch/repository");
  const { SubscriptionRepository } = await import("../repository");
  const { getPaymentProvider } = await import("../../payment/providers");
  const { PaymentRepository } = await import("../../payment/repository");

  const switches = await db
    .select({
      id: subscriptionProviderSwitches.id,
      provider: subscriptionProviderSwitches.fromProvider,
      providerSubscriptionId: subscriptionProviderSwitches.fromSubscriptionId,
      cancelMode: subscriptionProviderSwitches.cancelMode,
    })
    .from(subscriptionProviderSwitches)
    .where(
      and(
        eq(subscriptionProviderSwitches.status, SwitchStatus.CANCEL_FAILED),
        isNotNull(subscriptionProviderSwitches.cancelMode),
        inArray(
          subscriptionProviderSwitches.fromProvider,
          RECONCILED_PROVIDERS,
        ),
        lt(
          subscriptionProviderSwitches.updatedAt,
          new Date(now.getTime() - INTERRUPTED_AFTER_MS),
        ),
        onlyUserId
          ? eq(subscriptionProviderSwitches.userId, onlyUserId)
          : undefined,
      ),
    );
  const plans = {
    userId: subscriptions.userId,
    provider: subscriptions.provider,
    providerSubscriptionId: subscriptions.providerSubscriptionId,
  };
  const tracked = and(
    inArray(subscriptions.provider, RECONCILED_PROVIDERS),
    isNotNull(subscriptions.providerSubscriptionId),
    onlyUserId ? eq(subscriptions.userId, onlyUserId) : undefined,
  );
  const reversed = await db
    .select(plans)
    .from(subscriptions)
    .where(
      and(
        tracked,
        eq(subscriptions.status, SubscriptionStatus.CANCELED),
        or(
          inArray(subscriptions.cancellationTrigger, [
            ...DISPUTE_CANCELLATION_TRIGGERS,
          ]),
          isNotNull(terminationPaymentId),
        ),
        gt(
          subscriptions.endedAt,
          new Date(now.getTime() - REVERSED_LOOKBACK_MS),
        ),
      ),
    );
  const requested = await db
    .select(plans)
    .from(subscriptions)
    .where(
      and(
        tracked,
        inArray(subscriptions.status, LIVE_STATUSES),
        eq(subscriptions.cancelAtPeriodEnd, false),
        eq(subscriptions.cancellationSource, CancellationSource.IN_APP),
        eq(
          subscriptions.cancellationTrigger,
          CancellationTrigger.CUSTOMER_REQUEST,
        ),
        // Set once a cancellation went through: a plan taken back has it.
        isNull(subscriptions.cancellationAlertedAt),
      ),
    );
  return [
    ...switches.map(({ id, cancelMode, ...plan }): UnfinishedStop => ({
      ...plan,
      kind: "switch",
      atPeriodEnd: cancelMode === OldPlanCancelMode.AT_PERIOD_END,
      stop: async () => ({
        success: await ProviderSwitchRepository.stopOldPlan(id, logger),
      }),
      settle: () => ProviderSwitchRepository.markOldPlanStopped(id),
    })),
    ...reversed.flatMap(
      ({ provider, providerSubscriptionId }): UnfinishedStop[] =>
        providerSubscriptionId
          ? [
              {
                provider,
                providerSubscriptionId,
                kind: "reversal",
                atPeriodEnd: false,
                stop: () =>
                  getPaymentProvider(provider).cancelSubscription(
                    providerSubscriptionId,
                    logger,
                    defaultLocale,
                    false,
                    { note: "payment disputed or refunded" },
                  ),
              },
            ]
          : [],
    ),
    ...requested.flatMap(
      ({ provider, providerSubscriptionId, userId }): UnfinishedStop[] =>
        providerSubscriptionId && userId
          ? [
              {
                provider,
                providerSubscriptionId,
                kind: "customer",
                atPeriodEnd: true,
                settle: async (event) => {
                  await PaymentRepository.processVerifiedEvent(
                    event,
                    JSON.stringify(event),
                    locale,
                    logger,
                    provider,
                  );
                },
                stop: () =>
                  SubscriptionRepository.cancelSubscription(
                    {
                      cancelAtPeriodEnd: true,
                    },
                    userId,
                    logger,
                    locale,
                  ),
              },
            ]
          : [],
    ),
  ];
}

export async function finishInterruptedStops(
  params: {
    now: Date;
    dryRun: boolean;
    onlyUserId?: string;
    fetchState: SubscriptionStateFetcher;
  },
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<{ checked: number; stopped: number; failed: number }> {
  const { now, dryRun, onlyUserId, fetchState } = params;
  const stops = await listUnfinishedStops(now, logger, locale, onlyUserId);
  const counts = { checked: stops.length, stopped: 0, failed: 0 };
  for (const plan of stops) {
    const { provider, providerSubscriptionId, kind, atPeriodEnd } = plan;
    const details = { provider, subscriptionId: providerSubscriptionId, kind };
    const lookup = await fetchState(
      provider,
      providerSubscriptionId,
      `${now.toISOString().slice(0, 10)}_stop`,
      logger,
      now,
      now,
    );
    if (!lookup.ok) {
      counts.failed += 1;
      logger.error("A plan we stopped could not be read at the provider", {
        ...details,
        error: lookup.error,
      });
      continue;
    }
    const { ended, event } = lookup.state;
    if (ended || (atPeriodEnd && event.data.cancel_at_period_end)) {
      if (!dryRun) {
        await plan.settle?.(event);
      }
      continue;
    }
    logger.warn("A plan we stopped still renews at the provider", {
      ...details,
      dryRun,
    });
    if (dryRun) {
      continue;
    }
    const result = await plan.stop();
    if (result.success) {
      counts.stopped += 1;
    } else {
      counts.failed += 1;
      logger.error("A plan we stopped still renews and could not be stopped", {
        ...details,
      });
    }
  }
  return counts;
}

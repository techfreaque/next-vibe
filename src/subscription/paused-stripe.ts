import "server-only";

import type Stripe from "stripe";

import { paymentEnv } from "../payment/env";
import type { Subscription } from "./db";
import { SubscriptionStatus } from "./enum";

export const STRIPE_PAYMENT_GRACE_HOURS = 7 * 24;

export interface PausedStripeLapse {
  status:
    | typeof SubscriptionStatus.PAST_DUE
    | typeof SubscriptionStatus.CANCELED;
  effectiveAt: Date;
}

function coversRenewal(
  line: Stripe.InvoiceLineItem,
  item: Stripe.SubscriptionItem,
  now: Date,
): boolean {
  const detail = line.parent?.subscription_item_details;
  return (
    !!detail &&
    !detail.proration &&
    (!detail.subscription_item || detail.subscription_item === item.id) &&
    line.period.start * 1000 <= now.getTime() &&
    line.period.end > item.current_period_end
  );
}

/** Read the real Stripe period and invoice lines before inferring a lapse. */
export async function readPausedStripeLapse(
  stripe: Stripe,
  remote: Stripe.Subscription,
  cutoff: Date,
  now: Date,
): Promise<PausedStripeLapse | undefined> {
  if (
    paymentEnv.STRIPE_CHECKOUT_PAUSED !== "true" ||
    remote.status !== "active"
  ) {
    return undefined;
  }
  const item = remote.items.data[0];
  const cancelAt =
    remote.cancel_at ??
    (remote.cancel_at_period_end ? item?.current_period_end : undefined);
  if (cancelAt) {
    return cancelAt * 1000 < cutoff.getTime()
      ? {
          status: SubscriptionStatus.CANCELED,
          effectiveAt: new Date(cancelAt * 1000),
        }
      : undefined;
  }
  if (
    !item?.current_period_end ||
    item.current_period_end * 1000 >= cutoff.getTime()
  ) {
    return undefined;
  }
  for await (const invoice of stripe.invoices.list({
    subscription: remote.id,
    status: "paid",
    limit: 100,
  })) {
    const lines = invoice.lines.has_more
      ? stripe.invoices.listLineItems(invoice.id, { limit: 100 })
      : invoice.lines.data;
    for await (const line of lines) {
      if (coversRenewal(line, item, now)) {
        return undefined;
      }
    }
  }
  return {
    status: SubscriptionStatus.PAST_DUE,
    effectiveAt: new Date(item.current_period_end * 1000),
  };
}

/** An unchanged active Stripe period cannot reopen a local lapse. */
export function keepsPausedStripeLapse(
  local: Subscription,
  remote: Stripe.Subscription,
  now: number = Date.now(),
): boolean {
  const localEnd = local.currentPeriodEnd?.getTime();
  const remoteEnd = remote.items.data[0]?.current_period_end;
  const deadline =
    local.status === SubscriptionStatus.CANCELED
      ? (local.endedAt?.getTime() ?? localEnd)
      : localEnd;
  return (
    paymentEnv.STRIPE_CHECKOUT_PAUSED === "true" &&
    remote.status === "active" &&
    (local.status === SubscriptionStatus.PAST_DUE ||
      local.status === SubscriptionStatus.CANCELED) &&
    deadline !== undefined &&
    deadline <= now &&
    (!remoteEnd || localEnd === undefined || remoteEnd * 1000 <= localEnd)
  );
}

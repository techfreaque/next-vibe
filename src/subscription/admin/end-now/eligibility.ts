import "server-only";

import { type SQL, sql } from "drizzle-orm";

import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "@/payment/enum";
import { whopCheckoutIdSql } from "@/payment/providers/whop/api";
import { subscriptions } from "@/subscription/db";
import { SubscriptionStatus } from "@/subscription/enum";

export function isImmediatelyEnded(now: Date): SQL<boolean> {
  const cutoff = now.toISOString();
  return sql<boolean>`coalesce(
    ${subscriptions.status} = ${SubscriptionStatus.CANCELED}
    and ${subscriptions.endedAt} <= ${cutoff}::timestamptz
    and ${subscriptions.currentPeriodEnd} <= ${cutoff}::timestamptz,
    false
  )`;
}

const matchingRefund = sql`
  ${paymentRefunds.transactionId} = ${paymentTransactions.id}
    and ${paymentRefunds.status} = ${RefundStatus.SUCCEEDED}
    and ${paymentRefunds.currency} = ${paymentTransactions.currency}
    and ${paymentRefunds.amount} > 0`;

const fullRefund = sql`(
  select coalesce(sum(settled.amount), 0)
  from (
    select distinct on (${paymentRefunds.providerRefundId}) ${paymentRefunds.amount}
    from ${paymentRefunds}
    where ${matchingRefund}
    order by ${paymentRefunds.providerRefundId}, ${paymentRefunds.updatedAt} desc,
      ${paymentRefunds.id} desc
  ) settled
) >= ${paymentTransactions.amount}`;

const disputed = sql`exists (
  select 1 from ${paymentDisputes}
  where ${paymentDisputes.transactionId} = ${paymentTransactions.id}
    and ${paymentDisputes.status} in (
      ${DisputeStatus.NEEDS_RESPONSE}, ${DisputeStatus.UNDER_REVIEW},
      ${DisputeStatus.LOST}, ${DisputeStatus.CHARGE_REFUNDED}
    )
)`;

const webhookData = sql`((${paymentWebhooks.data} #>> '{}')::jsonb -> 'data')`;

// Older Whop checkout rows omitted the membership ID. The verified event
// keyed by the exact payment supplies it without inferring from the user.
export const legacyWhopMembership = sql`
  ${subscriptions.provider} = ${PaymentProvider.WHOP}
  and ${paymentTransactions.metadata}->>'subscriptionId' is null
  and exists (
    select 1 from ${paymentWebhooks}
    where ${paymentWebhooks.providerEventId} = 'whop_payment_' || ${paymentTransactions.providerPaymentIntentId}
      and ${paymentWebhooks.eventType} = 'checkout.session.completed'
      and ${paymentWebhooks.processed}
      and ${webhookData}->>'id' = ${paymentTransactions.providerPaymentIntentId}
      and ${webhookData}->>'membership_id' = ${subscriptions.providerSubscriptionId}
      and coalesce(${whopCheckoutIdSql(webhookData)},
        ${paymentTransactions.providerPaymentIntentId}) = ${paymentTransactions.providerSessionId}
  )`;

// Prefer itemized evidence. The clawback also marks disputed payments
// refunded, and a won dispute can restore credits without changing the status.
const unresolvedReversal = sql`
  ${paymentTransactions.status} = ${PaymentStatus.REFUNDED}
  and not exists (select 1 from ${paymentRefunds} where ${matchingRefund})
  and not exists (
    select 1 from ${paymentDisputes}
    where ${paymentDisputes.transactionId} = ${paymentTransactions.id}
  )
  and not exists (
    select 1 from ${paymentWebhooks}
    where ${paymentWebhooks.processed}
      and ${paymentWebhooks.eventType} = 'charge.dispute.closed'
      and (
        (${paymentTransactions.provider} = ${PaymentProvider.STRIPE}
          and coalesce(${webhookData}#>>'{object,payment_intent,id}', ${webhookData}#>>'{object,payment_intent}') = ${paymentTransactions.providerPaymentIntentId}
          and ${webhookData}#>>'{object,status}' = 'won')
        or (${paymentTransactions.provider} = ${PaymentProvider.WHOP}
          and ${webhookData}#>>'{payment,id}' = ${paymentTransactions.providerPaymentIntentId}
          and ${webhookData}->>'status' = 'won')
      )
  )`;

// NOWPayments uses one invoice per prepaid plan period. The session ID is the
// period's provider reference, and PAYMENT mode also serves credit packs.
export const exactPrepaidInvoice = sql<boolean>`(
  ${subscriptions.provider} = ${PaymentProvider.NOWPAYMENTS}
  and ${paymentTransactions.providerSessionId} = ${subscriptions.providerSubscriptionId}
  and (
    (${paymentTransactions.mode} = ${CheckoutMode.PAYMENT}
      and ${paymentTransactions.metadata}->>'type' = 'subscription')
    or (${paymentTransactions.mode} = ${CheckoutMode.SUBSCRIPTION}
      and (${paymentTransactions.metadata}->>'type') is distinct from 'credit_pack')
  )
)`;

/** Check the latest settled charge for this exact membership before looking at reversal evidence. */
export const terminationPaymentId = sql<string | null>`(
  select case when ${fullRefund} or ${disputed} or (${unresolvedReversal})
    then ${paymentTransactions.id} end
  from ${paymentTransactions}
  where ${paymentTransactions.userId} = ${subscriptions.userId}
    and ${paymentTransactions.provider} = ${subscriptions.provider}
    and ${paymentTransactions.status} in (${PaymentStatus.SUCCEEDED}, ${PaymentStatus.REFUNDED})
    and ${paymentTransactions.amount} > 0
    and (
      ${exactPrepaidInvoice}
      or (${subscriptions.provider} <> ${PaymentProvider.NOWPAYMENTS}
        and ${paymentTransactions.mode} = ${CheckoutMode.SUBSCRIPTION}
        and (${paymentTransactions.metadata}->>'subscriptionId' = ${subscriptions.providerSubscriptionId}
          or (${legacyWhopMembership})))
    )
  order by ${paymentTransactions.createdAt} desc,
    (${paymentTransactions.status} = ${PaymentStatus.SUCCEEDED}) desc,
    ${paymentTransactions.id} desc
  limit 1
)`;

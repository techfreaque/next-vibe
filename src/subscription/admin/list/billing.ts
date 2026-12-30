import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import {
  paymentAccountingOffers,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import { paymentInvoices, paymentTransactions } from "@/payment/db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
} from "@/payment/enum";
import {
  type RecurringFrequency,
  type RecurringListStatusValue,
  RecurringStatus,
} from "@/payment/invoice/recurring/enum";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  type SubscriptionPlanValue,
  SubscriptionStatus,
} from "@/subscription/enum";
import {
  ONE_TIME_INTERVAL,
  PAY_ONCE_METADATA_KEY,
} from "@/subscription/one-time-plan";
import { accountSearchSql } from "@/users/account-search-sql";

import {
  effectiveSubscriptionStatus,
  subscriptionLive,
  subscriptionSetToEnd,
} from "../effective-status";
import {
  exactPrepaidInvoice,
  legacyWhopMembership,
} from "../end-now/eligibility";

type BillingReader = Pick<typeof db, "select" | "selectDistinctOn">;

export const adminSubscriptionPlanId = sql<typeof SubscriptionPlanValue>`
  regexp_replace(${subscriptions.planId}, '^app[.]api[.]subscription[.]', '')
`;

const exactSubscription = sql<boolean>`coalesce(
  ${exactPrepaidInvoice} or (
    ${subscriptions.provider} <> ${PaymentProvider.NOWPAYMENTS}
    and ${paymentTransactions.mode} = ${CheckoutMode.SUBSCRIPTION}
    and (${paymentTransactions.metadata}->>'subscriptionId' = ${subscriptions.providerSubscriptionId}
      or ${legacyWhopMembership})
  ),
  false
)`;

/** Older checkouts without a membership reference need the same plan and term. */
// oxlint-disable-next-line typescript/explicit-function-return-type -- Drizzle infers the shared subquery column types.
export function latestSubscriptionCharge(client: BillingReader) {
  return client
    .select({
      id: paymentTransactions.id,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      at: paymentTransactions.createdAt,
      metadata: paymentTransactions.metadata,
      providerInvoiceId: paymentTransactions.providerInvoiceId,
      providerSessionId: paymentTransactions.providerSessionId,
      estimated: sql<boolean>`not ${exactSubscription}`.as("estimated"),
    })
    .from(paymentTransactions)
    .where(sql`
      ${paymentTransactions.userId} = ${subscriptions.userId}
      and ${paymentTransactions.provider} = ${subscriptions.provider}
      and ${paymentTransactions.status} = ${PaymentStatus.SUCCEEDED}
      and (${exactSubscription} or (
        ${subscriptions.provider} <> ${PaymentProvider.NOWPAYMENTS}
        and ${paymentTransactions.mode} = ${CheckoutMode.SUBSCRIPTION}
        and ${paymentTransactions.metadata}->>'subscriptionId' is null
        and regexp_replace(${paymentTransactions.metadata}->>'planId', '^app[.]api[.]subscription[.]', '') =
            ${adminSubscriptionPlanId}
        and regexp_replace(${paymentTransactions.metadata}->>'billingInterval', '^app[.]api[.]subscription[.]', '') =
            regexp_replace(${subscriptions.billingInterval}, '^app[.]api[.]subscription[.]', '')
        and abs(extract(epoch from (${paymentTransactions.createdAt} - (${subscriptions.currentPeriodStart} at time zone 'UTC')))) < 86400
      ))
    `)
    .orderBy(
      desc(paymentTransactions.createdAt),
      desc(exactSubscription),
      desc(paymentTransactions.id),
    )
    .limit(1)
    .as("subscription_charge");
}

/** Provider billing rows are a read model. The invoice runner owns manual schedules. */
// oxlint-disable-next-line typescript/explicit-function-return-type -- Drizzle infers the shared subquery column types.
export function subscriptionBillingRows(
  client: BillingReader,
  companyId: string,
  now: Date,
  search?: string,
) {
  const charge = latestSubscriptionCharge(client);
  const posting = client
    .select({
      companyId: paymentAccountingPostings.companyId,
      invoiceId: paymentAccountingPostings.invoiceId,
      journalEntryId: paymentAccountingPostings.journalEntryId,
    })
    .from(paymentAccountingPostings)
    .where(
      and(
        eq(paymentAccountingPostings.transactionId, charge.id),
        eq(paymentAccountingPostings.sourceKind, "sale"),
      ),
    )
    .limit(1)
    .as("subscription_sale");

  const bookedInvoice = client
    .selectDistinctOn(
      [paymentInvoices.companyId, paymentInvoices.journalEntryId],
      {
        id: paymentInvoices.id,
        companyId: paymentInvoices.companyId,
        journalEntryId: paymentInvoices.journalEntryId,
      },
    )
    .from(paymentInvoices)
    .where(sql`
      ${paymentInvoices.status} = ${InvoiceStatus.PAID}
      and ${paymentInvoices.companyId} = ${companyId}
      and ${paymentInvoices.journalEntryId} is not null
      and ${paymentInvoices.providerInvoiceId} like 'accounting:%'
    `)
    .orderBy(
      paymentInvoices.companyId,
      paymentInvoices.journalEntryId,
      desc(paymentInvoices.createdAt),
      desc(paymentInvoices.id),
    )
    .as("subscription_booked_invoice");

  // oxlint-disable-next-line typescript/explicit-function-return-type -- Drizzle infers the aliased invoice columns.
  const nativeInvoice = (alias: string) =>
    client
      .selectDistinctOn(
        [paymentInvoices.userId, paymentInvoices.providerInvoiceId],
        {
          id: paymentInvoices.id,
          companyId: paymentInvoices.companyId,
          userId: paymentInvoices.userId,
          reference: paymentInvoices.providerInvoiceId,
        },
      )
      .from(paymentInvoices)
      .where(sql`
      ${paymentInvoices.status} = ${InvoiceStatus.PAID}
      and ${paymentInvoices.userId} is not null
      and ${paymentInvoices.providerInvoiceId} not like 'accounting:%'
    `)
      .orderBy(
        paymentInvoices.userId,
        paymentInvoices.providerInvoiceId,
        sql`${paymentInvoices.companyId} is null`,
        desc(paymentInvoices.createdAt),
        desc(paymentInvoices.id),
      )
      .as(alias);
  const providerInvoice = nativeInvoice("subscription_provider_invoice");
  const checkoutInvoice = nativeInvoice("subscription_checkout_invoice");

  // A provider with multiple mapped issuers needs sale evidence to identify the company.
  const mappedIssuer = client
    .select({
      provider: paymentAccountingOffers.provider,
      companyId:
        sql<string>`min(${paymentAccountingOffers.companyId}::text)::uuid`.as(
          "companyId",
        ),
    })
    .from(paymentAccountingOffers)
    .groupBy(paymentAccountingOffers.provider)
    .having(sql`count(distinct ${paymentAccountingOffers.companyId}) = 1`)
    .as("subscription_provider_issuer");
  const status = effectiveSubscriptionStatus(now);
  const prepaid = sql`(
    ${subscriptions.provider} = ${PaymentProvider.NOWPAYMENTS}
    or ${subscriptions.interval} = ${ONE_TIME_INTERVAL}
    or coalesce(${charge.metadata}->>${PAY_ONCE_METADATA_KEY} = 'true', false)
  )`;
  const ending = sql`(${subscriptionSetToEnd} or ${prepaid})`;
  return client
    .select({
      id: subscriptions.id,
      customerName:
        sql<string>`coalesce(nullif(${users.privateName}, ''), ${users.email}, '')`.as(
          "customerName",
        ),
      planId: sql<
        typeof SubscriptionPlanValue | null
      >`${adminSubscriptionPlanId}`.as("planId"),
      ownTitle: sql<string | null>`null::text`.as("ownTitle"),
      frequency: sql<RecurringFrequency>`case
        when regexp_replace(${subscriptions.billingInterval}, '^app[.]api[.]subscription[.]', '') = ${BillingInterval.YEARLY}
        then 'YEARLY' else 'MONTHLY' end`.as("frequency"),
      nextRunDate: sql<
        string | null
      >`case when ${subscriptionLive} and not ${ending}
        then ${subscriptions.currentPeriodEnd}::date::text end`.as(
        "nextRunDate",
      ),
      endDate: sql<string | null>`case when ${subscriptionLive} and ${ending}
        then coalesce(${subscriptions.cancelAt}, ${subscriptions.currentPeriodEnd})::date::text end`.as(
        "endDate",
      ),
      currency: sql<string | null>`${charge.currency}`.as("currency"),
      total: sql<number | null>`${charge.amount}`.mapWith(Number).as("total"),
      status: sql<RecurringListStatusValue>`case
        when ${status} in (${SubscriptionStatus.PAST_DUE}, ${SubscriptionStatus.UNPAID})
        then ${RecurringStatus.OVERDUE}
        when ${status} = ${SubscriptionStatus.PAUSED} then ${RecurringStatus.PAUSED}
        when ${subscriptionLive} and ${ending} then ${RecurringStatus.ENDING}
        when ${subscriptionLive} then ${RecurringStatus.ACTIVE}
        else ${RecurringStatus.ENDED}
      end`.as("status"),
      source: sql<typeof PaymentProviderValue>`${subscriptions.provider}`.as(
        "source",
      ),
      userId: sql<string | null>`${subscriptions.userId}`.as("userId"),
      invoiceId: sql<string | null>`coalesce(
        ${posting.invoiceId}, ${bookedInvoice.id},
        case when ${providerInvoice.companyId} is null or ${providerInvoice.companyId} = ${companyId}
          then ${providerInvoice.id} end,
        case when ${checkoutInvoice.companyId} is null or ${checkoutInvoice.companyId} = ${companyId}
          then ${checkoutInvoice.id} end
      )`.as("invoiceId"),
    })
    .from(subscriptions)
    .leftJoin(users, eq(users.id, subscriptions.userId))
    .leftJoinLateral(charge, sql`true`)
    .leftJoinLateral(posting, sql`true`)
    .leftJoin(
      bookedInvoice,
      and(
        eq(bookedInvoice.companyId, posting.companyId),
        eq(bookedInvoice.journalEntryId, posting.journalEntryId),
      ),
    )
    .leftJoin(
      providerInvoice,
      and(
        eq(providerInvoice.userId, subscriptions.userId),
        eq(providerInvoice.reference, charge.providerInvoiceId),
      ),
    )
    .leftJoin(
      checkoutInvoice,
      and(
        eq(checkoutInvoice.userId, subscriptions.userId),
        eq(checkoutInvoice.reference, charge.providerSessionId),
      ),
    )
    .leftJoin(mappedIssuer, eq(mappedIssuer.provider, subscriptions.provider))
    .where(
      and(
        sql`
      coalesce(${posting.companyId}, ${providerInvoice.companyId}, ${checkoutInvoice.companyId}, ${mappedIssuer.companyId}) = ${companyId}::uuid
      and ${subscriptions.status} not in (${SubscriptionStatus.INCOMPLETE}, ${SubscriptionStatus.INCOMPLETE_EXPIRED})
    `,
        accountSearchSql(users, search),
      ),
    );
}

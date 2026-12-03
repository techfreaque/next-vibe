import "server-only";

import { type SQL, sql } from "drizzle-orm";

import {
  paymentAccountingEvidence,
  paymentAccountingOffers,
  paymentAccountingPostings,
} from "@/payment/accounting/db";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider } from "@/payment/enum";

/** A fee already debited to the processor expense must never produce a second expense bill. */
export function hasDirectProcessorFeePosting(): SQL {
  const fee = paymentAccountingEvidence;
  return sql`
    exists (
      select 1 from ${paymentAccountingPostings} as posting
      where posting.source_kind = 'fee'
        and posting.provider = ${fee.provider}
        and posting.merchant_id = ${fee.merchantId}
        and posting.external_id = ${fee.externalId}
    )`;
}

/** Resolve ownership independently of a processor's settlement currency when a sale is linked. */
export function processorFeeOwners(): SQL {
  const fee = paymentAccountingEvidence;
  return sql`
    with posted_owners as (
      select distinct posting.company_id
      from ${paymentAccountingPostings} as posting
      join ${paymentTransactions} as payment on payment.id = posting.transaction_id
      where posting.source_kind = 'sale'
        and posting.provider = ${fee.provider}
        and posting.merchant_id = ${fee.merchantId}
        and payment.provider = posting.provider
        and payment.provider_payment_intent_id = ${fee.paymentIntentId}
    ), matched_offers as (
      select m.company_id, bool_or(m.active) as active
      from ${paymentAccountingOffers} as m
      where m.provider = ${fee.provider}
        and m.merchant_id = ${fee.merchantId}
        and (m.provider = ${PaymentProvider.STRIPE} or m.currency = ${fee.currency})
      group by m.company_id
    )
    select company_id from posted_owners
    union all
    select company_id from matched_offers
    where not exists (select 1 from posted_owners)
      and exists (select 1 from matched_offers where active)
  `;
}

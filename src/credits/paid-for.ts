/**
 * What a payment entry of the ledger was: which plan or how many packs, and
 * the amount the member paid for it.
 *
 * A Whop payment row holds what Whop settled with us ($8 is stored as about
 * 7.46 EUR), never what the card was charged. The settlement at the ECB rate
 * of that day is within one percent of the list price it came from, so the
 * charge is the list price that fits. When none fits, no amount is shown.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { Currencies } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { exchangeRates } from "@/chart-of-accounts/db";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { priceLocaleFor } from "@/products/price-locale";
import {
  getPlanForTierProduct,
  getSubscriptionTiers,
  getTierProductForPlan,
  ProductIds,
  productsRepository,
} from "@/products/repository-client";
import {
  BillingInterval,
  type SubscriptionPlanValue,
} from "@/subscription/enum";

import type { CreditTransactionMetadata } from "./db";
import { CreditTransactionType, type CreditTransactionTypeValue } from "./enum";

export interface PaidFor {
  /** null: a credit pack. */
  plan: typeof SubscriptionPlanValue | null;
  /** What was charged; null when it can't be told, or nothing was. */
  amount: number | null;
  currency: Currencies | null;
  /** The whole payment went back. */
  refunded: boolean;
}

export interface LedgerPaymentEntry {
  id: string;
  type: typeof CreditTransactionTypeValue;
  createdAt: Date;
  metadata: CreditTransactionMetadata;
  /** Grant key of the entry's pack, where the entry has none itself. */
  packKey: string | null;
}

interface PaymentRow {
  id: string;
  amount: number;
  currency: Currencies;
  provider: string;
  status: string;
  sessionId: string | null;
  invoiceId: string | null;
  createdAt: Date;
  planId: string | null;
  interval: string | null;
  membershipId: string | null;
  quantity: number;
  isPack: boolean;
}

const LIST_CURRENCIES: Currencies[] = ["USD", "EUR", "GBP", "PLN"];
const SETTLEMENT_TOLERANCE = 0.015;
const DAY_MS = 24 * 60 * 60 * 1000;
/** A grant and the payment behind it are booked within this time. */
const GRANT_WINDOW_MS = 3 * DAY_MS;

function listPrice(
  row: Pick<PaymentRow, "planId" | "interval" | "quantity" | "isPack">,
  currency: string,
): number | null {
  const locale = priceLocaleFor("en-GLOBAL", currency);
  if (row.isPack) {
    const pack = productsRepository.getProduct(
      ProductIds.CREDIT_PACK,
      locale,
      "one_time",
    );
    return pack.price * row.quantity;
  }
  const product = row.planId ? getTierProductForPlan(row.planId) : null;
  const tier = getSubscriptionTiers(locale).find(
    ({ productId }) => productId === product,
  );
  if (!tier) {
    return null;
  }
  return row.interval?.endsWith(BillingInterval.YEARLY)
    ? tier.yearlyPrice
    : tier.price;
}

/** `perEuro`: what one euro was worth on the day of the payment. */
export function chargedAmount(
  row: Pick<
    PaymentRow,
    | "amount"
    | "currency"
    | "provider"
    | "planId"
    | "interval"
    | "quantity"
    | "isPack"
  >,
  perEuro: ReadonlyMap<string, number>,
): { amount: number; currency: Currencies } | null {
  const asStored = { amount: row.amount, currency: row.currency };
  if (
    row.provider !== PaymentProvider.WHOP ||
    listPrice(row, row.currency) === row.amount
  ) {
    return asStored;
  }
  const from = row.currency === "EUR" ? 1 : perEuro.get(row.currency);
  for (const currency of LIST_CURRENCIES) {
    const to = currency === "EUR" ? 1 : perEuro.get(currency);
    const price = listPrice(row, currency);
    if (
      from &&
      to &&
      price &&
      Math.abs((row.amount / from) * to - price) <= price * SETTLEMENT_TOLERANCE
    ) {
      return { amount: price, currency };
    }
  }
  return null;
}

/** Period keys name the membership they belong to: `renewal_<id>_<end>`. */
function membershipOf(key: string | null): string | null {
  return (
    key?.match(
      /^(?:renewal_|yearly-month:|yearly-backfill:)(.+)[_:]\d+$/,
    )?.[1] ?? null
  );
}

async function euroRates(day: string): Promise<ReadonlyMap<string, number>> {
  const rows = await db
    .selectDistinctOn([exchangeRates.quoteCurrency], {
      currency: exchangeRates.quoteCurrency,
      rate: exchangeRates.rate,
    })
    .from(exchangeRates)
    .where(
      and(
        eq(exchangeRates.baseCurrency, "EUR"),
        inArray(exchangeRates.quoteCurrency, LIST_CURRENCIES),
        eq(exchangeRates.source, "ECB"),
        sql`${exchangeRates.companyId} is null`,
        sql`${exchangeRates.rateDate} <= ${day}::date`,
      ),
    )
    .orderBy(exchangeRates.quoteCurrency, sql`${exchangeRates.rateDate} desc`);
  return new Map(rows.map(({ currency, rate }) => [currency, rate]));
}

/** Keyed by ledger entry. Entries without a known payment are left out. */
export async function readPaidFor(
  userId: string,
  entries: readonly LedgerPaymentEntry[],
): Promise<ReadonlyMap<string, PaidFor>> {
  const result = new Map<string, PaidFor>();
  const paying = entries.filter(
    ({ type, metadata }) =>
      (type === CreditTransactionType.SUBSCRIPTION ||
        type === CreditTransactionType.PURCHASE ||
        type === CreditTransactionType.REFUND) &&
      !("bonusGrant" in metadata),
  );
  if (paying.length === 0) {
    return result;
  }
  const stored = await db
    .select({
      id: paymentTransactions.id,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      provider: paymentTransactions.provider,
      status: paymentTransactions.status,
      sessionId: paymentTransactions.providerSessionId,
      invoiceId: paymentTransactions.providerInvoiceId,
      createdAt: paymentTransactions.createdAt,
      planId: sql<string | null>`${paymentTransactions.metadata}->>'planId'`,
      interval: sql<
        string | null
      >`${paymentTransactions.metadata}->>'billingInterval'`,
      membershipId: sql<
        string | null
      >`${paymentTransactions.metadata}->>'subscriptionId'`,
      quantity: sql<
        string | null
      >`${paymentTransactions.metadata}->>'quantity'`,
      kind: sql<string | null>`${paymentTransactions.metadata}->>'type'`,
    })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
      ),
    );
  const payments: PaymentRow[] = stored.map(({ kind, ...row }) => ({
    ...row,
    amount: Number(row.amount),
    quantity: Number(row.quantity ?? 1) || 1,
    isPack: kind === "credit_pack",
  }));

  const planOf = (row: PaymentRow): PaidFor["plan"] => {
    const product = row.planId ? getTierProductForPlan(row.planId) : null;
    return product ? getPlanForTierProduct(product) : null;
  };
  const rates = new Map<string, ReadonlyMap<string, number>>();
  const describe = async (
    row: PaymentRow,
    { charged, refund }: { charged: boolean; refund: boolean },
  ): Promise<PaidFor | null> => {
    const plan = planOf(row);
    if (!plan && !row.isPack) {
      return null;
    }
    let paid: ReturnType<typeof chargedAmount> = null;
    if (charged) {
      const day = row.createdAt.toISOString().slice(0, 10);
      const known = rates.get(day) ?? (await euroRates(day));
      rates.set(day, known);
      paid = chargedAmount(row, known);
    }
    return {
      plan,
      amount: paid?.amount ?? null,
      currency: paid?.currency ?? null,
      refunded: refund,
    };
  };

  const grants: { id: string; row: PaymentRow; distance: number }[] = [];
  for (const { id, type, metadata, packKey, createdAt } of paying) {
    if (type === CreditTransactionType.REFUND) {
      const row =
        "originalTransactionId" in metadata
          ? payments.find((p) => p.id === metadata.originalTransactionId)
          : undefined;
      const back = row?.status === PaymentStatus.REFUNDED;
      const paid =
        row && (await describe(row, { charged: back, refund: back }));
      if (paid) {
        result.set(id, paid);
      }
      continue;
    }
    const key = ("sessionId" in metadata && metadata.sessionId) || packKey;
    const invoiceKey = "grantKey" in metadata ? metadata.grantKey : undefined;
    const membership = membershipOf(key);
    const wantsPack = type === CreditTransactionType.PURCHASE;
    for (const row of payments) {
      const distance = Math.abs(row.createdAt.getTime() - createdAt.getTime());
      const exact =
        (key && (row.sessionId === key || row.invoiceId === key)) ||
        (row.invoiceId &&
          invoiceKey === `subscription-invoice:${row.invoiceId}`);
      if (
        row.isPack === wantsPack &&
        (exact ||
          (membership &&
            (row.membershipId === membership || row.sessionId === membership)))
      ) {
        grants.push({ id, row, distance: exact ? 0 : distance });
      }
    }
  }
  // The nearest pairs first: one payment stands on one entry only. A later
  // month of a yearly plan names the plan and no amount.
  const used = new Set<string>();
  const named = new Set<string>();
  for (const { id, row, distance } of grants.toSorted(
    (a, b) => a.distance - b.distance,
  )) {
    if (named.has(id)) {
      continue;
    }
    named.add(id);
    const charged = distance <= GRANT_WINDOW_MS && !used.has(row.id);
    if (charged) {
      used.add(row.id);
    }
    const paid = await describe(row, { charged, refund: false });
    if (paid) {
      result.set(id, paid);
    }
  }
  return result;
}

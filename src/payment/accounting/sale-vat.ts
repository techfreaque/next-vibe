/**
 * VAT inside the price of a platform sale: where the customer is, how much
 * the company sold to EU consumers so far, and the resulting VAT record.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountType } from "@/chart-of-accounts/enum";
import type { ProfileCountry } from "@/tax/compliance/profiles";
import type {
  EuConsumerTurnover,
  SaleVatDecision,
} from "@/tax/compliance/sale-vat";
import {
  EU_CONSUMER_BASES,
  type SaleVatRecord,
} from "@/tax/compliance/sale-vat-record";

import { paymentInvoices } from "../db";
import { PaymentProvider, type PaymentProviderValue } from "../enum";
import { knownCountry } from "../risk/geography";
import {
  loadStripeEvidence,
  loadWhopEvidence,
} from "../risk/provider-evidence";
import { standardRevenueCodes } from "./constants";

type Reader = Pick<typeof db, "select">;

interface PaidSale {
  provider: typeof PaymentProviderValue;
  externalId: string;
  paymentIntentId?: string | null;
}

/**
 * Billing country the payment provider verified, per provider payment id.
 * One piece of evidence from a third party is enough below EUR 100,000 of EU
 * consumer sales (Implementing Regulation 282/2011 Art. 24b).
 */
export async function loadBillingCountriesOfSales(
  sales: readonly PaidSale[],
): Promise<Map<string, string>> {
  const idOf = (sale: PaidSale): string =>
    sale.paymentIntentId ?? sale.externalId;
  const ids = (provider: typeof PaymentProviderValue): string[] => [
    ...new Set(sales.filter((sale) => sale.provider === provider).map(idOf)),
  ];
  const countries = new Map<string, string>();
  const add = (id: string, value: string | null | undefined): void => {
    const country = knownCountry(value);
    if (country) {
      countries.set(id, country);
    }
  };
  for (const [id, row] of await loadWhopEvidence(ids(PaymentProvider.WHOP))) {
    add(id, row.country);
  }
  for (const id of ids(PaymentProvider.STRIPE)) {
    add(id, (await loadStripeEvidence(id))?.country);
  }
  return countries;
}

/** Net sales to consumers in other EU countries, this and last calendar year. */
export async function loadEuConsumerTurnover(
  reader: Reader,
  companyId: string,
  day: string,
): Promise<EuConsumerTurnover> {
  const year = Number(day.slice(0, 4));
  const saleYear = sql<number>`extract(year from ${paymentInvoices.invoiceDate})::int`;
  const rows = await reader
    .select({
      year: saleYear.mapWith(Number),
      cents:
        sql<number>`sum((${paymentInvoices.metadata}->'saleVat'->>'eurNetCents')::bigint)`.mapWith(
          Number,
        ),
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        inArray(sql`${paymentInvoices.metadata}->'saleVat'->>'basis'`, [
          ...EU_CONSUMER_BASES,
        ]),
        inArray(saleYear, [year - 1, year]),
      ),
    )
    .groupBy(saleYear);
  const of = (wanted: number): number =>
    rows.find((row) => row.year === wanted)?.cents ?? 0;
  return { previousYearCents: of(year - 1), currentYearCents: of(year) };
}

/** The record stored with the document; `direction` is -1 for credit notes. */
export function saleVatRecord(input: {
  decision: SaleVatDecision;
  grossMinor: number;
  taxMinor: number;
  /** 1 unit of the document currency in EUR. */
  eurRate: number;
  direction: 1 | -1;
  restated?: SaleVatRecord["restated"];
}): SaleVatRecord {
  const net = (input.grossMinor - input.taxMinor) * input.direction;
  return {
    version: 1,
    treatment: input.decision.treatment,
    basis: input.decision.basis,
    rate: input.decision.rate,
    taxCountry: input.decision.taxCountry,
    netMinor: net,
    taxMinor: input.taxMinor === 0 ? 0 : input.taxMinor * input.direction,
    eurNetCents: Math.round(net * input.eurRate),
    ...(input.restated ? { restated: input.restated } : {}),
  };
}

/** Revenue account of a VAT payer for sales with and without domestic VAT. */
export async function loadStandardRevenueAccount(
  reader: Reader,
  companyId: string,
  country: ProfileCountry,
  taxed: boolean,
): Promise<typeof accountNodes.$inferSelect | undefined> {
  const codes = standardRevenueCodes[country];
  if (!codes) {
    return undefined;
  }
  const [account] = await reader
    .select()
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.code, taxed ? codes.taxed : codes.untaxed),
        eq(accountNodes.type, AccountType.REVENUE),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
      ),
    )
    .limit(1);
  return account;
}

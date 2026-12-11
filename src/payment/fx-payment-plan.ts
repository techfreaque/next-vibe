/**
 * Server side of a payment in another currency than the document's: checks
 * the bank account currency, resolves the payment-to-document rate (a rate
 * the user entered wins over the stored one) and the rate that translates
 * the bank line into functional currency. A missing rate is returned as
 * data so the endpoint refuses the payment and names the pair and day.
 */

import "server-only";

import { and, desc, eq } from "drizzle-orm";

import {
  type MissingExchangeRate,
  requireExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { bankStatements } from "@/finance/bank/db";

import { convertPaymentToDocument, roundPaymentRate } from "./fx-payment";
import { toUnits, UNITS_PER_MAJOR } from "./settlement";

export interface FxPaymentPlan {
  paymentCurrency: string;
  /** Ledger units (4 decimals) of the amount that moved in payment currency. */
  paymentUnits: number;
  /** Document-currency cents this payment settles. */
  documentCents: number;
  /** 1 payment currency = rate document currency. */
  rate: number;
  rateSource: "ENTERED" | "ECB" | "MANUAL" | "IDENTITY";
  /** 1 payment currency = functionalRate functional currency. */
  functionalRate: number;
  /** 1 document currency = settlementRate functional (advance lines). */
  settlementRate: number;
}

export type FxPaymentPlanResult =
  | { kind: "same" }
  | { kind: "plan"; plan: FxPaymentPlan }
  | { kind: "missingRate"; missing: MissingExchangeRate }
  | { kind: "bankCurrency"; bankCurrency: string; paymentCurrency: string }
  | { kind: "paymentAmount" };

/** Currency of the latest imported statement of a bank account, if any. */
export async function bankAccountCurrency(
  tx: LedgerTransaction,
  companyId: string,
  accountId: string,
): Promise<string | null> {
  const [statement] = await tx
    .select({ currency: bankStatements.currency })
    .from(bankStatements)
    .where(
      and(
        eq(bankStatements.companyId, companyId),
        eq(bankStatements.accountId, accountId),
      ),
    )
    .orderBy(desc(bankStatements.endDate))
    .limit(1);
  return statement?.currency.toUpperCase() ?? null;
}

/** True for a positive amount with at most two decimals. */
export function isCentAmount(amount: number): boolean {
  const cents = Math.round(amount * 100);
  return Number.isSafeInteger(cents) && cents > 0 && cents / 100 === amount;
}

export async function planFxPayment(
  tx: LedgerTransaction,
  input: {
    companyId: string;
    documentCurrency: string;
    functionalCurrency: string;
    paymentCurrency: string | undefined;
    paymentAmount: number | undefined;
    exchangeRate: number | undefined;
    paidAt: Date;
    bankAccountId: string | undefined;
  },
): Promise<FxPaymentPlanResult> {
  if (!input.paymentCurrency) {
    return { kind: "same" };
  }
  const paymentCurrency = input.paymentCurrency.trim().toUpperCase();
  const documentCurrency = input.documentCurrency.toUpperCase();
  const functionalCurrency = input.functionalCurrency.toUpperCase();

  if (input.bankAccountId) {
    const bankCurrency = await bankAccountCurrency(
      tx,
      input.companyId,
      input.bankAccountId,
    );
    if (bankCurrency && bankCurrency !== paymentCurrency) {
      return { kind: "bankCurrency", bankCurrency, paymentCurrency };
    }
  }
  if (paymentCurrency === documentCurrency) {
    return { kind: "same" };
  }

  const paymentAmount = input.paymentAmount;
  const paymentUnits =
    paymentAmount === undefined ? null : toUnits(paymentAmount);
  if (
    paymentAmount === undefined ||
    paymentUnits === null ||
    !isCentAmount(paymentAmount)
  ) {
    return { kind: "paymentAmount" };
  }

  let rate: number;
  let rateSource: FxPaymentPlan["rateSource"];
  if (input.exchangeRate !== undefined) {
    rate = roundPaymentRate(input.exchangeRate);
    rateSource = "ENTERED";
  } else {
    const stored = await requireExchangeRate(
      tx,
      paymentCurrency,
      documentCurrency,
      input.paidAt,
      input.companyId,
    );
    if (!stored.rate) {
      return { kind: "missingRate", missing: stored.missing };
    }
    rate = stored.rate.rate;
    rateSource = stored.rate.source;
  }
  if (!(rate > 0)) {
    return { kind: "paymentAmount" };
  }
  const documentAmount = convertPaymentToDocument(paymentAmount, rate);
  if (documentAmount === null) {
    return { kind: "paymentAmount" };
  }

  let functionalRate: number;
  if (paymentCurrency === functionalCurrency) {
    functionalRate = 1;
  } else if (documentCurrency === functionalCurrency) {
    functionalRate = rate;
  } else {
    const stored = await requireExchangeRate(
      tx,
      paymentCurrency,
      functionalCurrency,
      input.paidAt,
      input.companyId,
    );
    if (!stored.rate) {
      return { kind: "missingRate", missing: stored.missing };
    }
    functionalRate = stored.rate.rate;
  }

  return {
    kind: "plan",
    plan: {
      paymentCurrency,
      paymentUnits,
      documentCents: Math.round(documentAmount * 100),
      rate,
      rateSource,
      functionalRate,
      settlementRate: roundPaymentRate(functionalRate / rate),
    },
  };
}

/** Line description that keeps the payment's rate on the journal. */
export function fxPaymentNote(
  plan: FxPaymentPlan,
  documentCurrency: string,
): string {
  const paid = (plan.paymentUnits / UNITS_PER_MAJOR).toFixed(2);
  const settled = (plan.documentCents / 100).toFixed(2);
  return `${plan.paymentCurrency} ${paid} = ${documentCurrency.toUpperCase()} ${settled} at 1 ${plan.paymentCurrency} = ${plan.rate} ${documentCurrency.toUpperCase()} (${plan.rateSource.toLowerCase()} rate)`;
}

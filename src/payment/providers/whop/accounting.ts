import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import type {
  WhopDisputeScope,
  WhopMerchantEvidence,
  WhopRefundScope,
  WhopSaleScope,
} from "../../accounting/evidence";
import { whopRequest, type WhopResult } from "./api";

const ledgerReference = z.object({ id: z.string() }).nullish();
const ledgerCurrency = z.object({
  code: z.string(),
  precision: z.string().regex(/^1[0]{2,15}$/u),
});
const ledgerMovement = z.object({
  id: z.string().min(1).max(255),
  amount: z.string().regex(/^-?[1-9]\d{0,19}$/u),
  currency: ledgerCurrency,
  payment_id: z.string(),
  posted_at: z.iso.datetime({ offset: true }),
});
const saleFeeTypes = [
  "payment_processing_fixed_fee",
  "payment_processing_percentage_fee",
  "whop_processing_fee",
  "fraud_prevention_fee",
  "fx_percentage_fee",
  "billing_percentage_fee",
  "orchestration_percentage_fee",
  "cross_border_percentage_fee",
  "sales_tax_fee",
  "three_ds_fixed_fee",
] as const;
const saleLedger = z.object({
  data: z
    .array(
      ledgerMovement.extend({
        line_type: z.enum([
          "payment_gross",
          "sales_tax_remittance",
          "sales_tax_remittance_reversal",
          ...saleFeeTypes,
          "payment_refund",
          "payment_refund_reversal",
          "payment_dispute",
          "payment_dispute_reversal",
          "payment_dispute_fee",
          "dispute_alert_fee",
        ]),
        resource: ledgerReference,
        source: ledgerReference,
      }),
    )
    .max(25),
  page_info: z.discriminatedUnion("has_next_page", [
    z.object({ has_next_page: z.literal(false) }),
    z.object({ has_next_page: z.literal(true), end_cursor: z.string().min(1) }),
  ]),
});

type LedgerLines = z.infer<typeof saleLedger>["data"];

async function readPaymentLedger(
  accountId: string,
  paymentId: string,
): Promise<WhopResult<LedgerLines>> {
  const lines: LedgerLines = [];
  const seen = new Set<string>();
  const signal = AbortSignal.timeout(15_000);
  let balanceType: "total" | undefined = "total";
  let cursor: string | undefined;
  do {
    const page = await whopRequest({
      method: "GET",
      path: "/financial_activity",
      schema: saleLedger,
      signal,
      query: {
        account_id: accountId,
        payment_id: paymentId,
        ...(balanceType && { balance_type: balanceType }),
        include_resource: "true",
        limit: "25",
        ...(cursor && { cursor }),
      },
    });
    if (!page.ok) {
      return page;
    }
    // Older Whop movements can be present only in the unfiltered activity feed.
    if (
      balanceType &&
      !cursor &&
      !page.data.data.length &&
      !page.data.page_info.has_next_page
    ) {
      balanceType = undefined;
      continue;
    }
    lines.push(...page.data.data);
    if (!page.data.page_info.has_next_page) {
      return { ok: true, data: lines, remoteRequestId: page.remoteRequestId };
    }
    cursor = page.data.page_info.end_cursor;
    if (seen.has(cursor)) {
      return {
        ok: false,
        status: 200,
        message: "Whop ledger cursor repeated",
        remoteRequestId: page.remoteRequestId,
      };
    }
    seen.add(cursor);
  } while (!signal.aborted);
  return { ok: false, status: 0, message: "Whop ledger lookup timed out" };
}

function ledgerMinor(line: z.infer<typeof ledgerMovement>): number | undefined {
  const scaled = BigInt(line.amount) * BigInt(100);
  const precision = BigInt(line.currency.precision);
  const minor = Number(scaled / precision);
  return scaled % precision === BigInt(0) && Math.abs(minor) <= 9_999_999_999
    ? minor
    : undefined;
}

/** Fee lines Whop charges after the sale: issuer alert and dispute fees. */
export interface WhopPostSaleFee {
  id: string;
  minor: number;
  sourceDate: Date;
}

const postSaleFeeTypes: readonly string[] = [
  "dispute_alert_fee",
  "payment_dispute_fee",
];

function postSaleFees(
  lines: z.infer<typeof saleLedger>["data"],
  paymentId: string,
  currency: string,
): WhopPostSaleFee[] | undefined {
  const fees: WhopPostSaleFee[] = [];
  for (const line of lines) {
    if (
      line.payment_id !== paymentId ||
      !postSaleFeeTypes.includes(line.line_type)
    ) {
      continue;
    }
    const minor = ledgerMinor(line);
    if (
      minor === undefined ||
      minor >= 0 ||
      line.currency.code.toUpperCase() !== currency
    ) {
      return undefined;
    }
    fees.push({
      id: line.id,
      minor: -minor,
      sourceDate: new Date(line.posted_at),
    });
  }
  return fees;
}

/**
 * Issuer alert and dispute fees of one payment from its complete ledger.
 * Undefined when the ledger cannot be read or a fee line is malformed.
 */
export async function readWhopPostSaleFees(scope: {
  accountId: string;
  paymentId: string;
  currency: string;
}): Promise<WhopPostSaleFee[] | undefined> {
  const result = await readPaymentLedger(scope.accountId, scope.paymentId);
  return result.ok
    ? postSaleFees(result.data, scope.paymentId, scope.currency)
    : undefined;
}

/**
 * What the Whop account lost to a dispute, unless it was reversed. The ledger
 * is kept in the currency of the sale while the card network disputes the
 * amount the cardholder was billed (prod 2026-12-23: a 20.00 USD sale disputed
 * as 25.81 SGD), so the stated amount is compared only in the same currency.
 */
export async function verifyWhopDisputeDebit(
  dispute: WhopDisputeScope,
  saleCurrency: WhopSaleScope["currency"],
  providerEventId?: string,
): Promise<{ currency: WhopSaleScope["currency"]; minor: number } | undefined> {
  const result = await readPaymentLedger(dispute.accountId, dispute.paymentId);
  const reject = (reason: string): undefined => {
    createEndpointLogger(false, defaultLocale).warn(
      "Whop dispute ledger did not corroborate the lost dispute",
      {
        reason,
        occurrenceEvidence: {
          status: result.ok ? undefined : result.status,
          remoteRequestId: result.remoteRequestId,
          providerEventId,
        },
      },
    );
    return undefined;
  };
  if (!result.ok) {
    return reject("lookupFailed");
  }
  const lines = result.data.filter(
    (line) =>
      line.payment_id === dispute.paymentId &&
      (line.source?.id === dispute.disputeId ||
        line.resource?.id === dispute.disputeId),
  );
  const debits = lines.filter(
    ({ line_type }) => line_type === "payment_dispute",
  );
  const [debit] = debits;
  if (!debit || debits.length !== 1) {
    return reject(debit ? "severalDebits" : "debitMissing");
  }
  if (lines.some(({ line_type }) => line_type === "payment_dispute_reversal")) {
    return reject("debitReversed");
  }
  if (debit.currency.code.toUpperCase() !== saleCurrency) {
    return reject("debitCurrencyIsNotTheSaleCurrency");
  }
  const minor = ledgerMinor(debit);
  if (
    minor === undefined ||
    minor >= 0 ||
    (dispute.currency === saleCurrency && minor !== -dispute.grossMinor)
  ) {
    return reject("debitAmountMismatch");
  }
  if (new Date(debit.posted_at) > dispute.closedAt) {
    return reject("debitAfterClosing");
  }
  return { currency: saleCurrency, minor: -minor };
}

/** Reconcile sale-time credits and debits in a complete account snapshot. */
export async function readWhopSaleCredit(
  sale: WhopSaleScope,
  providerEventId?: string,
): Promise<
  | {
      merchant: WhopMerchantEvidence;
      fees: { id: string; minor: number; sourceDate: Date }[];
    }
  | undefined
> {
  const response = await readPaymentLedger(sale.accountId, sale.paymentId);
  if (!response.ok) {
    const diagnostics = {
      status: response.status,
      remoteRequestId: response.remoteRequestId,
      reason:
        response.status >= 200 && response.status < 300
          ? "invalidLedgerResponse"
          : "requestFailed",
    };
    createEndpointLogger(false, defaultLocale).error(
      "Whop sale ledger lookup failed",
      {
        ...diagnostics,
        occurrenceEvidence: { ...diagnostics, providerEventId },
      },
    );
    return undefined;
  }
  const reject = (reason: string): undefined => {
    createEndpointLogger(false, defaultLocale).warn(
      "Whop sale ledger did not corroborate the verified payment",
      { reason, remoteRequestId: response.remoteRequestId },
    );
    return undefined;
  };
  const lines = response.data;
  if (new Set(lines.map(({ id }) => id)).size !== lines.length) {
    return reject("duplicateLedgerLine");
  }
  let total = 0;
  let taxRemittance = 0;
  const fees: { id: string; minor: number; sourceDate: Date }[] = [];
  for (const line of lines) {
    if (
      line.payment_id !== sale.paymentId ||
      line.currency.code.toUpperCase() !== sale.currency
    ) {
      return reject("paymentOrCurrencyMismatch");
    }
    const minor = ledgerMinor(line);
    if (line.line_type === "dispute_alert_fee") {
      // An issuer alert after the sale: booked with the refund it triggers.
      if (
        new Date(line.posted_at) <= sale.paidAt ||
        minor === undefined ||
        minor >= 0
      ) {
        return reject("invalidDisputeAlertFee");
      }
      continue;
    }
    if (
      line.line_type === "payment_refund" ||
      line.line_type === "payment_refund_reversal" ||
      line.line_type === "sales_tax_remittance_reversal" ||
      line.line_type === "payment_dispute" ||
      line.line_type === "payment_dispute_reversal" ||
      line.line_type === "payment_dispute_fee"
    ) {
      const refund =
        line.line_type === "payment_refund" ||
        line.line_type === "payment_refund_reversal" ||
        line.line_type === "sales_tax_remittance_reversal";
      const prefix = refund ? /^rf_[a-zA-Z0-9_]+$/u : /^dspt_[a-zA-Z0-9_]+$/u;
      const references = new Set(
        [line.source?.id, line.resource?.id].filter(
          (id) => id && prefix.test(id),
        ),
      );
      const reversal =
        line.line_type === "payment_refund_reversal" ||
        line.line_type === "sales_tax_remittance_reversal" ||
        line.line_type === "payment_dispute_reversal";
      if (
        references.size !== 1 ||
        new Date(line.posted_at) <= sale.paidAt ||
        minor === undefined ||
        (reversal ? minor <= 0 : minor >= 0)
      ) {
        return reject("invalidPostSaleMovement");
      }
      continue;
    }
    if (line.line_type === "payment_gross") {
      if (total || minor !== sale.totalMinor) {
        return reject("grossDoesNotMatch");
      }
      total = minor;
    } else if (line.line_type === "sales_tax_remittance") {
      if (
        taxRemittance ||
        minor !== sale.subtotalMinor - sale.totalMinor ||
        minor >= 0
      ) {
        return reject("taxRemittanceDoesNotMatch");
      }
      taxRemittance = -minor;
    } else {
      if (minor === undefined || minor >= 0) {
        return reject("invalidSaleFee");
      }
      fees.push({
        id: line.id,
        minor: -minor,
        sourceDate: new Date(line.posted_at),
      });
    }
  }
  if (!total) {
    return reject("grossMissing");
  }
  if (total - taxRemittance !== sale.subtotalMinor) {
    return reject("taxRemittanceMissing");
  }
  if (
    sale.subtotalMinor - fees.reduce((sum, fee) => sum + fee.minor, 0) !==
    sale.proceedsMinor
  ) {
    return reject("feesDoNotReconcile");
  }
  return {
    merchant: {
      accountId: sale.accountId,
      paymentId: sale.paymentId,
      currency: sale.currency,
      considerationMinor: sale.subtotalMinor,
      sourceDate: sale.paidAt,
    },
    fees,
  };
}

/** Match the debit in the complete payment ledger by the signed refund id. */
export async function readWhopRefundDebit(
  refund: WhopRefundScope,
  sale?: WhopSaleScope,
): Promise<WhopMerchantEvidence | undefined> {
  const result = await readPaymentLedger(refund.accountId, refund.paymentId);
  if (!result.ok) {
    return undefined;
  }
  const movements = result.data.filter(
    (line) =>
      line.payment_id === refund.paymentId &&
      (line.source?.id === refund.refundId ||
        line.resource?.id === refund.refundId),
  );
  const debits = movements.filter(
    ({ line_type }) => line_type === "payment_refund",
  );
  const [line] = debits;
  const debit = line && ledgerMinor(line);
  if (
    !line ||
    debits.length !== 1 ||
    movements.some(
      ({ line_type }) => line_type === "payment_refund_reversal",
    ) ||
    line.currency.code.toUpperCase() !== refund.currency ||
    debit === undefined ||
    debit >= 0 ||
    debit < -refund.refundedMinor
  ) {
    return undefined;
  }
  const taxReversals = movements.filter(
    ({ line_type }) => line_type === "sales_tax_remittance_reversal",
  );
  const [taxReversal] = taxReversals;
  const tax = taxReversal ? ledgerMinor(taxReversal) : 0;
  if (
    taxReversals.length > 1 ||
    tax === undefined ||
    (taxReversal &&
      (taxReversal.currency.code.toUpperCase() !== refund.currency ||
        tax <= 0)) ||
    tax >= -debit
  ) {
    return undefined;
  }
  // Whop can post the buyer-tax reversal after the refund debit.
  if (
    !taxReversal &&
    sale &&
    BigInt(2) *
      BigInt(refund.refundedMinor) *
      BigInt(sale.totalMinor - sale.subtotalMinor) >=
      BigInt(sale.totalMinor)
  ) {
    return undefined;
  }
  return {
    accountId: refund.accountId,
    paymentId: refund.paymentId,
    refundId: refund.refundId,
    considerationMinor: -debit - tax,
    currency: refund.currency,
    sourceDate: new Date(line.posted_at),
  };
}

import "server-only";

import { z } from "zod";

import type {
  WhopMerchantEvidence,
  WhopRefundScope,
  WhopSaleScope,
} from "../../accounting/evidence";
import { whopRequest } from "./api";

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
const refundLedger = z.object({
  data: z.tuple([
    ledgerMovement.extend({
      line_type: z.literal("payment_refund"),
      resource: ledgerReference,
      source: ledgerReference,
    }),
  ]),
  page_info: z.object({ has_next_page: z.literal(false) }),
});
const saleLedger = z.object({
  data: z
    .array(
      ledgerMovement.extend({
        line_type: z.enum([
          "payment_gross",
          "payment_processing_fixed_fee",
          "payment_processing_percentage_fee",
          "whop_processing_fee",
          "payment_refund",
          "payment_refund_reversal",
          "payment_dispute",
          "payment_dispute_reversal",
          "payment_dispute_fee",
        ]),
        resource: ledgerReference,
        source: ledgerReference,
      }),
    )
    .max(25),
  page_info: z.object({ has_next_page: z.literal(false) }),
});

function ledgerMinor(line: z.infer<typeof ledgerMovement>): number | undefined {
  const scaled = BigInt(line.amount) * BigInt(100);
  const precision = BigInt(line.currency.precision);
  const minor = Number(scaled / precision);
  return scaled % precision === BigInt(0) && Math.abs(minor) <= 9_999_999_999
    ? minor
    : undefined;
}

/** Reconcile sale-time credits and debits in a complete account snapshot. */
export async function readWhopSaleCredit(sale: WhopSaleScope): Promise<
  | {
      merchant: WhopMerchantEvidence;
      fees: { id: string; minor: number; sourceDate: Date }[];
    }
  | undefined
> {
  const response = await whopRequest({
    method: "GET",
    path: "/financial_activity",
    schema: saleLedger,
    query: {
      account_id: sale.accountId,
      payment_id: sale.paymentId,
      balance_type: "total",
      include_resource: "true",
      limit: "25",
    },
  });
  if (!response.ok) {
    return undefined;
  }
  const lines = response.data.data;
  if (new Set(lines.map(({ id }) => id)).size !== lines.length) {
    return undefined;
  }
  let total = 0;
  const fees: { id: string; minor: number; sourceDate: Date }[] = [];
  for (const line of lines) {
    if (
      line.payment_id !== sale.paymentId ||
      line.currency.code.toUpperCase() !== sale.currency
    ) {
      return undefined;
    }
    const minor = ledgerMinor(line);
    if (
      line.line_type === "payment_refund" ||
      line.line_type === "payment_refund_reversal" ||
      line.line_type === "payment_dispute" ||
      line.line_type === "payment_dispute_reversal" ||
      line.line_type === "payment_dispute_fee"
    ) {
      const refund =
        line.line_type === "payment_refund" ||
        line.line_type === "payment_refund_reversal";
      const prefix = refund ? /^rf_[a-zA-Z0-9_]+$/u : /^dspt_[a-zA-Z0-9_]+$/u;
      const references = new Set(
        [line.source?.id, line.resource?.id].filter(
          (id) => id && prefix.test(id),
        ),
      );
      const reversal =
        line.line_type === "payment_refund_reversal" ||
        line.line_type === "payment_dispute_reversal";
      if (
        references.size !== 1 ||
        new Date(line.posted_at) <= sale.paidAt ||
        minor === undefined ||
        (reversal ? minor <= 0 : minor >= 0)
      ) {
        return undefined;
      }
      continue;
    }
    if (line.line_type === "payment_gross") {
      if (total || minor !== sale.totalMinor) {
        return undefined;
      }
      total = minor;
    } else {
      if (minor === undefined || minor >= 0) {
        return undefined;
      }
      fees.push({
        id: line.id,
        minor: -minor,
        sourceDate: new Date(line.posted_at),
      });
    }
  }
  if (
    !total ||
    total - fees.reduce((sum, fee) => sum + fee.minor, 0) !== sale.proceedsMinor
  ) {
    return undefined;
  }
  return {
    merchant: {
      accountId: sale.accountId,
      paymentId: sale.paymentId,
      currency: sale.currency,
      considerationMinor: total,
      sourceDate: sale.paidAt,
    },
    fees,
  };
}

/** Call only for a refund of a sale with proven zero buyer tax. */
export async function readWhopRefundDebit(
  refund: WhopRefundScope,
): Promise<WhopMerchantEvidence | undefined> {
  const result = await whopRequest({
    method: "GET",
    path: "/financial_activity",
    schema: refundLedger,
    query: {
      account_id: refund.accountId,
      payment_id: refund.paymentId,
      resource_id: refund.refundId,
      balance_type: "total",
      include_resource: "true",
      limit: "2",
    },
  });
  if (!result.ok) {
    return undefined;
  }
  const [line] = result.data.data;
  if (
    line.payment_id !== refund.paymentId ||
    (line.source?.id !== refund.refundId &&
      line.resource?.id !== refund.refundId) ||
    line.currency.code.toUpperCase() !== refund.currency ||
    ledgerMinor(line) !== -refund.refundedMinor
  ) {
    return undefined;
  }
  return {
    accountId: refund.accountId,
    paymentId: refund.paymentId,
    refundId: refund.refundId,
    considerationMinor: refund.refundedMinor,
    currency: refund.currency,
    sourceDate: new Date(line.posted_at),
  };
}

import "server-only";

import { and, eq, or } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import { paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { decimalToMinor } from "../money";
import type { AccountingEvidence } from "./evidence";

const testFlag = z.json().optional();
const testPayment = z.object({
  livemode: testFlag,
  testMode: testFlag,
  test: testFlag,
  seed: testFlag,
});

export async function matchAccountingTransaction(
  reader: Pick<typeof db, "select">,
  evidence: AccountingEvidence,
): Promise<typeof paymentTransactions.$inferSelect | undefined> {
  const { checkoutId, invoiceReference, paymentIntentId, provider } = evidence;
  if (!checkoutId && !invoiceReference && !paymentIntentId) {
    return undefined;
  }
  const whop = provider === PaymentProvider.WHOP;
  if (whop && !paymentIntentId) {
    return undefined;
  }
  const rows = await reader
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, provider),
        or(
          !whop && checkoutId
            ? eq(paymentTransactions.providerSessionId, checkoutId)
            : undefined,
          !whop && invoiceReference
            ? eq(paymentTransactions.providerInvoiceId, invoiceReference)
            : undefined,
          paymentIntentId
            ? eq(paymentTransactions.providerPaymentIntentId, paymentIntentId)
            : undefined,
        ),
      ),
    )
    .limit(2);
  const [row] = rows;
  if (
    !row ||
    rows.length !== 1 ||
    (row.status !== PaymentStatus.SUCCEEDED &&
      row.status !== PaymentStatus.REFUNDED)
  ) {
    return undefined;
  }

  if (evidence.sourceKind === "sale") {
    const test = testPayment.safeParse(row.metadata);
    const markedTest =
      row.providerSessionId?.startsWith("cs_test_") ||
      (test.success &&
        (String(test.data.livemode).toLowerCase() === "false" ||
          [test.data.testMode, test.data.test, test.data.seed].some(
            (value) => String(value).toLowerCase() === "true",
          )));
    const production =
      evidence.merchantId.startsWith("production:") ||
      evidence.merchantId.startsWith("live:") ||
      provider === PaymentProvider.NOWPAYMENTS;
    if (
      (production && markedTest) ||
      (checkoutId &&
        row.providerSessionId &&
        row.providerSessionId !== checkoutId) ||
      (invoiceReference &&
        row.providerInvoiceId &&
        row.providerInvoiceId !== invoiceReference) ||
      (paymentIntentId &&
        row.providerPaymentIntentId &&
        row.providerPaymentIntentId !== paymentIntentId) ||
      row.currency !== evidence.currency ||
      decimalToMinor(row.amount) !== evidence.grossMinor
    ) {
      return undefined;
    }
  }
  return row;
}

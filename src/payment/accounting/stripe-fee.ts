import "server-only";

import { z } from "zod";

import { PaymentProvider } from "../enum";
import { StripeProvider } from "../providers/stripe/repository";
import {
  type AccountingEvidence,
  readVerifiedAccountingEvidence,
} from "./evidence";

const balanceId = z.string().regex(/^txn_[a-zA-Z0-9]+$/u);
const chargeReference = z
  .object({
    type: z.enum(["charge.succeeded", "charge.updated"]),
    account: z
      .string()
      .regex(/^acct_[a-zA-Z0-9]+$/u)
      .optional(),
    data: z.object({
      object: z
        .object({
          id: z.string().regex(/^ch_[a-zA-Z0-9]+$/u),
          paid: z.literal(true),
          captured: z.literal(true),
          balance_transaction: z.union([
            balanceId,
            z.object({ id: balanceId }),
          ]),
        })
        .passthrough(),
    }),
  })
  .passthrough();

/** Resolve a balance-transaction reference from an already verified charge delivery. */
export async function readStripeProcessorFeeEvidence(
  body: string,
  credentialId: string,
): Promise<AccountingEvidence | undefined> {
  let parsed: ReturnType<typeof chargeReference.safeParse>;
  try {
    parsed = chargeReference.safeParse(JSON.parse(body));
  } catch {
    return undefined;
  }
  if (!parsed.success) {
    return undefined;
  }
  const envelope = parsed.data;
  const stripe = StripeProvider.getStripe();
  if (!stripe) {
    return undefined;
  }
  const charge = envelope.data.object;
  const reference =
    typeof charge.balance_transaction === "string"
      ? charge.balance_transaction
      : charge.balance_transaction.id;
  const balance = await stripe.balanceTransactions.retrieve(
    reference,
    {},
    envelope.account ? { stripeAccount: envelope.account } : undefined,
  );
  const sourceId =
    typeof balance.source === "string" ? balance.source : balance.source?.id;
  if (
    balance.id !== reference ||
    sourceId !== charge.id ||
    balance.reporting_category !== "charge" ||
    balance.fee <= 0
  ) {
    return undefined;
  }
  return readVerifiedAccountingEvidence(
    JSON.stringify({
      ...envelope,
      data: { object: { ...charge, balance_transaction: balance } },
    }),
    PaymentProvider.STRIPE,
    credentialId,
  );
}

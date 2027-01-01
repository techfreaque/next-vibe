import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";

import { paymentAccountingEvidence } from "../accounting/db";
import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "../db";
import { PaymentProvider, RefundStatus } from "../enum";
import { minorToDecimal } from "../money";
import { whopMoneySchema, whopMoneyToMinor } from "../providers/whop/api";
import {
  PaymentAlertEvent,
  RefundTrigger,
  type RefundTriggerValue,
} from "../risk/alert/enum";
import type { PaymentAlertFacts } from "../risk/alert/facts";
import {
  protectiveRefundCases,
  protectiveRefundPayments,
} from "../risk/protective-refund/db";
import { WHOP_PAYMENT_PREFIX } from "../risk/provider-evidence";
import { webhookPayload } from "../risk/provider-payload";
import { readRefundMetadata } from "./record";

type Payment = typeof paymentTransactions.$inferSelect;
const customerNoticeSchema = z.enum([
  "sent",
  "pending",
  "unconfirmed",
  "provider delivery unknown",
  "not sent",
]);
export type ReversalCustomerNotice = z.infer<typeof customerNoticeSchema>;
type AlertTarget =
  | {
      kind: "refund" | "dispute";
      transactionId: string | null;
      paymentIntentId?: string | null;
      providerSessionId?: string | null;
      reference: string;
    }
  | { kind: "protective"; caseId: string };

const whopSaleAmounts = z.object({
  total: whopMoneySchema,
  amount_after_fees: whopMoneySchema,
});
const reversalPaymentMetadata = z.object({
  cardSwitchDuplicate: z.boolean().optional(),
  /** The issuer flagged this other payment of the same buyer. */
  issuerFlag: z
    .object({ paymentId: z.string(), reason: z.string().nullable() })
    .optional()
    .catch(undefined),
});

type RefundDetails = {
  reference: string;
  amount: string;
  currency: string;
  admin: boolean;
};

const protectiveTriggers = {
  manual: RefundTrigger.MANUAL,
  blocked_card: RefundTrigger.BLOCKED_CARD,
  risk_rule: RefundTrigger.RISK_RULE,
} as const;

function providerRefundTrigger(
  meta: ReturnType<typeof readRefundMetadata>,
  admin: boolean,
  cardSwitchDuplicate: boolean,
): typeof RefundTriggerValue {
  if (meta.issuerAlert) {
    return RefundTrigger.ISSUER_ALERT;
  }
  if (meta.providerAutomatic) {
    return RefundTrigger.PROVIDER;
  }
  if (admin) {
    return RefundTrigger.ADMIN;
  }
  return cardSwitchDuplicate ? RefundTrigger.DUPLICATE : RefundTrigger.STANDARD;
}

async function stripeRefundDetails(chargeId: string): Promise<RefundDetails[]> {
  const { StripeProvider } = await import("../providers/stripe/repository");
  const client = StripeProvider.getStripe();
  const details: RefundDetails[] = [];
  if (client) {
    for await (const refund of client.refunds.list({
      charge: chargeId,
      limit: 100,
    })) {
      if (refund.status === "succeeded") {
        details.push({
          reference: refund.id,
          amount: minorToDecimal(refund.amount),
          currency: refund.currency.toUpperCase(),
          admin: Boolean(refund.metadata?.adminId),
        });
      }
    }
  }
  return details;
}

function moneyInCurrency(
  value: z.infer<typeof whopMoneySchema>,
  currency: string,
): number | null {
  return typeof value === "object" && value.currency?.toUpperCase() === currency
    ? whopMoneyToMinor(value)
    : null;
}

async function processingFee(payment: Payment): Promise<number | null> {
  const paymentId = payment.providerPaymentIntentId;
  if (!paymentId) {
    return null;
  }
  const [booked] = await db
    .select({ fee: paymentAccountingEvidence.feeMinor })
    .from(paymentAccountingEvidence)
    .where(
      and(
        eq(paymentAccountingEvidence.provider, payment.provider),
        eq(paymentAccountingEvidence.sourceKind, "sale"),
        eq(paymentAccountingEvidence.externalId, paymentId),
        eq(paymentAccountingEvidence.currency, payment.currency),
      ),
    )
    .limit(1);
  const bookedFee = booked?.fee ?? null;
  if (bookedFee !== null || payment.provider !== PaymentProvider.WHOP) {
    return bookedFee;
  }
  const payload = webhookPayload(paymentWebhooks.data);
  const [signed] = await db
    .select({
      total: sql`${payload}->'data'->'total'`,
      amount_after_fees: sql`${payload}->'data'->'amount_after_fees'`,
    })
    .from(paymentWebhooks)
    .where(
      eq(paymentWebhooks.providerEventId, `${WHOP_PAYMENT_PREFIX}${paymentId}`),
    )
    .limit(1);
  const parsed = whopSaleAmounts.safeParse(signed);
  if (!parsed.success) {
    return null;
  }
  const gross = moneyInCurrency(parsed.data.total, payment.currency);
  const net = moneyInCurrency(parsed.data.amount_after_fees, payment.currency);
  return gross !== null && net !== null && gross >= net ? gross - net : null;
}

async function whopPostSaleFee(payment: Payment): Promise<number | null> {
  if (
    payment.provider !== PaymentProvider.WHOP ||
    !payment.providerPaymentIntentId
  ) {
    return null;
  }
  const paymentId = payment.providerPaymentIntentId;
  const payload = webhookPayload(paymentWebhooks.data);
  const [delivery] = await db
    .select({
      account: sql`coalesce(${payload}->'data'->>'account_id', ${payload}->>'account_id', ${payload}->>'company_id')`,
    })
    .from(paymentWebhooks)
    .where(
      eq(paymentWebhooks.providerEventId, `${WHOP_PAYMENT_PREFIX}${paymentId}`),
    )
    .limit(1);
  const account = z
    .string()
    .regex(/^biz_[A-Za-z0-9]+$/u)
    .safeParse(delivery?.account);
  if (!account.success) {
    return null;
  }
  const { readWhopPostSaleFees } = await import("../providers/whop/accounting");
  const fees = await readWhopPostSaleFees({
    accountId: account.data,
    paymentId,
    currency: payment.currency,
  });
  return fees?.reduce((sum, fee) => sum + fee.minor, 0) ?? null;
}

/** Whether the customer knows. Null: the notice goes out by itself later. */
const customerTold: Record<ReversalCustomerNotice, boolean | null> = {
  sent: true,
  pending: null,
  unconfirmed: false,
  "provider delivery unknown": false,
  "not sent": false,
};

/** One case entry for a confirmed refund or dispute. The refund or dispute row
 * owns the claim, including when a fallback provider ID is later upgraded. */
export async function sendReversalOpsMail(
  target: AlertTarget,
  customerNotice: ReversalCustomerNotice | null,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const table = target.kind === "dispute" ? paymentDisputes : paymentRefunds;
    const reference =
      target.kind === "dispute"
        ? paymentDisputes.providerDisputeId
        : paymentRefunds.providerRefundId;
    const stripeCumulative =
      target.kind === "refund" && target.reference.startsWith("ch_");
    const reversalMatch =
      target.kind === "protective"
        ? and(
            eq(protectiveRefundCases.id, target.caseId),
            eq(paymentRefunds.status, RefundStatus.SUCCEEDED),
            sql`${paymentRefunds.metadata}->>'source' = 'protective'`,
          )
        : and(
            target.transactionId
              ? eq(table.transactionId, target.transactionId)
              : target.paymentIntentId
                ? eq(
                    paymentTransactions.providerPaymentIntentId,
                    target.paymentIntentId,
                  )
                : eq(
                    paymentTransactions.providerSessionId,
                    target.providerSessionId ?? "",
                  ),
            eq(reference, target.reference),
          );
    const rows = await db
      .select({
        rowId: table.id,
        reference,
        amount: table.amount,
        currency: table.currency,
        metadata: table.metadata,
        payment: paymentTransactions,
        caseId: protectiveRefundCases.id,
        trigger: protectiveRefundCases.trigger,
        caseReason: protectiveRefundCases.reason,
        savedNotice: sql`${table.metadata}->>'reversalOpsCustomerNotice'`,
      })
      .from(table)
      .innerJoin(
        paymentTransactions,
        eq(paymentTransactions.id, table.transactionId),
      )
      .leftJoin(
        protectiveRefundPayments,
        eq(protectiveRefundPayments.paymentId, paymentTransactions.id),
      )
      .leftJoin(
        protectiveRefundCases,
        eq(protectiveRefundCases.id, protectiveRefundPayments.caseId),
      )
      .where(
        and(
          reversalMatch,
          stripeCumulative
            ? undefined
            : sql`not (coalesce(${table.metadata}, '{}'::jsonb) ? 'reversalOpsMailClaimedAt')`,
          customerNotice === null
            ? sql`${table.metadata} ? 'reversalOpsCustomerNotice'`
            : undefined,
        ),
      );

    const now = new Date();
    const reversals: {
      payment: Payment;
      reference: string;
      amount: number;
      currency: string;
      feeMinor: number;
      trigger: typeof RefundTriggerValue;
      reason: string | null;
      told: boolean | null;
    }[] = [];
    for (const row of rows) {
      // The protective case sends after its own buyer-notice decision. A
      // refund webhook can arrive while that decision is still in flight.
      if (target.kind === "refund" && row.caseId) {
        continue;
      }
      const notice =
        customerNoticeSchema.safeParse(row.savedNotice).data ?? customerNotice;
      if (!notice) {
        continue;
      }
      if (!row.savedNotice && customerNotice) {
        await db
          .update(table)
          .set({
            metadata: sql`coalesce(${table.metadata}, '{}'::jsonb) || jsonb_build_object('reversalOpsCustomerNotice', ${customerNotice}::text)`,
          })
          .where(
            and(
              eq(table.id, row.rowId),
              sql`${table.metadata}->>'reversalOpsCustomerNotice' is null`,
            ),
          );
      }
      const meta = readRefundMetadata(row.metadata);
      const paymentMetadata = reversalPaymentMetadata.safeParse(
        row.payment.metadata,
      ).data;
      const entries =
        stripeCumulative && row.payment.provider === PaymentProvider.STRIPE
          ? await stripeRefundDetails(row.reference)
          : [
              {
                reference: row.reference,
                amount: row.amount,
                currency: row.currency,
                admin: meta.source === "admin",
              },
            ];
      if (entries.length === 0) {
        logger.error(
          "Stripe confirmed refund details unavailable for ops mail",
          {
            chargeId: row.reference,
          },
        );
        continue;
      }
      const fee = await processingFee(row.payment);
      const postSaleFee =
        meta.issuerAlert || target.kind === "dispute"
          ? await whopPostSaleFee(row.payment)
          : null;
      const flagged = paymentMetadata?.issuerFlag !== undefined;
      for (const entry of entries) {
        const suffix = stripeCumulative ? `:${entry.reference}` : "";
        const claimKey = `reversalOpsMailClaimedAt${suffix}`;
        const [claimed] = await db
          .update(table)
          .set({
            metadata: sql`coalesce(${table.metadata}, '{}'::jsonb) || jsonb_build_object(${claimKey}::text, now())`,
          })
          .where(
            and(
              eq(table.id, row.rowId),
              sql`not (coalesce(${table.metadata}, '{}'::jsonb) ? ${claimKey})`,
            ),
          )
          .returning({ id: table.id });
        if (!claimed) {
          continue;
        }
        reversals.push({
          payment: row.payment,
          reference: entry.reference,
          amount: Number(entry.amount),
          currency: entry.currency,
          feeMinor: (fee ?? 0) + (postSaleFee ?? 0),
          trigger: row.trigger
            ? row.trigger === "risk_rule" && flagged
              ? RefundTrigger.FLAGGED
              : protectiveTriggers[row.trigger]
            : providerRefundTrigger(
                meta,
                entry.admin,
                paymentMetadata?.cardSwitchDuplicate === true,
              ),
          // The other triggers already say why in their own text.
          reason:
            row.trigger === "manual" ||
            (row.trigger === "risk_rule" && !flagged)
              ? row.caseReason
              : null,
          told: customerTold[notice],
        });
      }
    }
    // One mail for everything that went back at once, a sum per currency.
    for (const group of Map.groupBy(
      reversals,
      ({ payment, currency }) => `${payment.userId}:${currency}`,
    ).values()) {
      const [first] = group;
      const { userId, id } = first.payment;
      const feeMinor = group.reduce((sum, row) => sum + row.feeMinor, 0);
      const paymentIds = [...new Set(group.map(({ payment }) => payment.id))];
      await AlertCasesRepository.raise(
        {
          kind: AlertKind.PAYMENT,
          key: userId ?? id,
          severity: target.kind === "dispute" ? 3 : 1,
          causes: group.map((row) => `${target.kind}:${row.reference}`),
          facts: {
            at: now.toISOString(),
            userId,
            paymentIds,
            ...(target.kind === "dispute"
              ? { event: PaymentAlertEvent.DISPUTED }
              : {
                  event: PaymentAlertEvent.REFUNDED,
                  refund: {
                    total: {
                      amount: group
                        .reduce((sum, row) => sum + row.amount, 0)
                        .toFixed(2),
                      currency: first.currency,
                    },
                    trigger: first.trigger,
                    ...(first.reason && { reason: first.reason }),
                    fee:
                      feeMinor > 0
                        ? {
                            amount: minorToDecimal(feeMinor),
                            currency: first.payment.currency,
                          }
                        : null,
                    customerTold: first.told,
                  },
                }),
          } satisfies PaymentAlertFacts,
        },
        logger,
        now,
      );
    }
  } catch (error) {
    logger.error("Reversal ops mail failed", {
      target,
      error: parseError(error),
    });
  }
}

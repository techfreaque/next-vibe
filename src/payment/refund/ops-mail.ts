import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import {
  isProductionMailer,
  sendViaPlatformMailer,
} from "@/messenger/system-mailbox/platform-send";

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
import { paymentRiskAssessments } from "../risk/db";
import { paymentHoldReviews } from "../risk/hold-review/db";
import {
  protectiveRefundCases,
  protectiveRefundPayments,
} from "../risk/protective-refund/db";
import { WHOP_PAYMENT_PREFIX } from "../risk/provider-evidence";
import { webhookPayload } from "../risk/provider-payload";
import { dossierUrl } from "../risk/review-alert";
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

export const reversalOpsMailConfig = {
  enabled: (): boolean => isProductionMailer() && !coreEnv.IS_PREVIEW_MODE,
};

type RefundDetails = {
  reference: string;
  amount: string;
  currency: string;
  reason: string | null;
  admin: boolean;
};

const protectiveTriggers = {
  manual: "admin protective refund",
  blocked_card: "automatic refund after a match to a blocked card account",
  risk_rule: "automatic protective risk rule",
};

function providerRefundTrigger(
  meta: ReturnType<typeof readRefundMetadata>,
  admin: boolean,
  cardSwitchDuplicate: boolean,
): string {
  if (meta.issuerAlert) {
    return "automatic issuer alert refund";
  }
  if (meta.providerAutomatic) {
    return "automatic provider refund";
  }
  if (admin) {
    return "admin refund";
  }
  return cardSwitchDuplicate
    ? "automatic refund of a duplicate card-switch payment"
    : "provider refund";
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
          reason: refund.reason ?? null,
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

/** One confirmed reversal notice to support and its ops copy. The row owns
 * the SMTP claim, including when a fallback provider ID is later upgraded. */
export async function sendReversalOpsMail(
  target: AlertTarget,
  customerNotice: ReversalCustomerNotice | null,
  logger: EndpointLogger,
): Promise<void> {
  if (!reversalOpsMailConfig.enabled()) {
    return;
  }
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
        reason: table.reason,
        metadata: table.metadata,
        payment: paymentTransactions,
        caseId: protectiveRefundCases.id,
        trigger: protectiveRefundCases.trigger,
        assessment: {
          level: paymentRiskAssessments.level,
          score: paymentRiskAssessments.score,
          version: paymentRiskAssessments.rulesVersion,
          signals: paymentRiskAssessments.signals,
        },
        holdReason: paymentHoldReviews.reason,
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
      .leftJoin(
        paymentRiskAssessments,
        eq(paymentRiskAssessments.paymentTransactionId, paymentTransactions.id),
      )
      .leftJoin(
        paymentHoldReviews,
        eq(
          paymentHoldReviews.providerPaymentId,
          paymentTransactions.providerPaymentIntentId,
        ),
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

    const [to, ccEmail] = conversionMailRecipients();
    if (!to) {
      return;
    }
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
      const kind = target.kind === "dispute" ? "dispute" : "refund";
      const entries =
        stripeCumulative && row.payment.provider === PaymentProvider.STRIPE
          ? await stripeRefundDetails(row.reference)
          : [
              {
                reference: row.reference,
                amount: row.amount,
                currency: row.currency,
                reason:
                  meta.providerReason ??
                  (kind === "dispute" ? row.reason : null),
                admin: false,
              },
            ];
      if (entries.length === 0) {
        logger.error(
          "Stripe confirmed refund details unavailable for ops mail",
          { chargeId: row.reference },
        );
        continue;
      }
      const fee = await processingFee(row.payment);
      const postSaleFee =
        meta.issuerAlert || target.kind === "dispute"
          ? await whopPostSaleFee(row.payment)
          : null;
      for (const entry of entries) {
        const trigger =
          kind === "dispute"
            ? "card issuer dispute"
            : row.trigger
              ? row.trigger === "risk_rule" && paymentMetadata?.issuerFlag
                ? `automatic refund: the card issuer or the customer (Resolution Center) flagged ${paymentMetadata.issuerFlag.paymentId === row.payment.id ? "this payment" : `payment ${paymentMetadata.issuerFlag.paymentId} of the same buyer`} (${paymentMetadata.issuerFlag.reason ?? "no reason given"})`
                : protectiveTriggers[row.trigger]
              : providerRefundTrigger(
                  meta,
                  entry.admin,
                  paymentMetadata?.cardSwitchDuplicate === true,
                );
        const subject = `[unbottled ${row.caseId ? "protective refund" : kind}] ${entry.amount} ${entry.currency} · ${entry.reference}`;
        const signals = row.assessment?.signals
          ?.map(({ code, points }) => `${code} (${points})`)
          .join(", ");
        const body = [
          `Trigger: ${trigger}`,
          `Provider: ${row.payment.provider.split(".").at(-1)}`,
          `Amount: ${entry.amount} ${entry.currency}`,
          `Original processing fees retained: ${fee === null ? "unavailable" : `${minorToDecimal(fee)} ${row.payment.currency}`}`,
          ...(meta.issuerAlert || target.kind === "dispute"
            ? [
                `Issuer alert and dispute fees: ${postSaleFee === null ? "unavailable" : `${minorToDecimal(postSaleFee)} ${row.payment.currency}`}`,
              ]
            : []),
          `Provider reason: ${entry.reason ?? "unavailable"}`,
          `Risk: ${row.assessment ? `v${row.assessment.version} ${row.assessment.level} ${row.assessment.score}` : "unavailable"}`,
          `Signals: ${signals || "none recorded"}`,
          `Hold decision reason: ${row.holdReason ?? "none recorded"}`,
          `Customer mail: ${notice}`,
          `Reference: ${entry.reference}`,
          `Payment: ${row.payment.id}`,
          ...(row.caseId ? [`Case: ${row.caseId}`] : []),
          ...(row.payment.userId
            ? [`Dossier: ${dossierUrl(row.payment.userId)}`]
            : []),
        ].join("\n");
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
        const sent = await sendViaPlatformMailer(
          { to, ccEmail, subject, text: body },
          logger,
          defaultLocale,
        );
        if (!sent.ok) {
          // A provider can accept mail before the SMTP reply is lost. Keep the
          // claim and expose the unconfirmed delivery for an operator to check.
          logger.error("Reversal ops mail could not be confirmed", {
            reversalId: row.rowId,
            detail: sent.detail,
          });
          continue;
        }
        await db
          .update(table)
          .set({
            metadata: sql`coalesce(${table.metadata}, '{}'::jsonb) || jsonb_build_object(${`reversalOpsMailSentAt${suffix}`}::text, now(), ${`reversalOpsMailMessageId${suffix}`}::text, ${sent.messageId ?? null}::text)`,
          })
          .where(eq(table.id, row.rowId));
      }
    }
  } catch (error) {
    logger.error("Reversal ops mail failed", {
      target,
      error: parseError(error),
    });
  }
}

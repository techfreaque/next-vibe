import "server-only";

import { and, eq, inArray, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { PaymentProvider } from "../../enum";
import {
  decryptWhopAttemptMailEvidence,
  whopAttemptEvidenceSchema,
} from "../../providers/whop/attempt-evidence";
import {
  type CardPaymentEvidence,
  paymentEvidenceDate,
  WHOP_PAYMENT_PREFIX,
  whopBillingAddress,
  whopCard,
  whopIin,
  whopLastFour,
  whopPaymentData,
} from "../provider-evidence";
import { type CardholderNameEvidence, countDistinctCardholders } from "./names";
import { whopCardNumberKey, whopFingerprintCardSchema } from "./whop";

const signedRowSchema = z.object({
  card: whopFingerprintCardSchema,
  name: z.string().nullish(),
  created: z.string().nullish(),
  attempted: z.string().nullish(),
  paid: z.string().nullish(),
});

function sameCard(
  attempt: SQL,
  numberKey: string,
  fingerprint: string | null | undefined,
): SQL {
  const byNumber = sql`${attempt}->>'cardNumberKey' = ${numberKey}`;
  return fingerprint
    ? sql`(${byNumber} or ${attempt}->>'cardFingerprint' = ${fingerprint})`
    : byNumber;
}

export async function loadWhopCardholderNameCount(
  evidence: CardPaymentEvidence | undefined,
  observedAt: Date,
): Promise<number> {
  // Same card number: declines often arrive without expiry, so the full
  // instrument key would miss them. Rows stored before cardNumberKey existed
  // still match by their full fingerprint.
  const instrument = evidence?.whopCard;
  if (
    !evidence?.attemptCardIdentity ||
    !instrument?.issuer_identification_number ||
    !instrument.last4
  ) {
    return 0;
  }
  const numberKey = evidence.attemptCardIdentity;
  const fingerprint = evidence.cardIdentity;
  const attempt = sql`${paymentTransactions.metadata}->'whopAttempt'`;
  const signedAttempt = sql`${whopPaymentData}->'whopAttempt'`;
  const [signed, failed] = await Promise.all([
    db
      .select({
        card: sql`${whopCard}`,
        name: sql`${whopBillingAddress}->>'name'`,
        created: sql`${whopPaymentData}->>'created_at'`,
        attempted: sql`${whopPaymentData}->>'last_payment_attempt_at'`,
        paid: sql`${whopPaymentData}->>'paid_at'`,
        receivedAt: paymentWebhooks.createdAt,
      })
      .from(paymentWebhooks)
      .where(
        and(
          sql`left(${paymentWebhooks.providerEventId}, ${WHOP_PAYMENT_PREFIX.length}) = ${WHOP_PAYMENT_PREFIX}`,
          eq(whopIin, instrument.issuer_identification_number),
          eq(whopLastFour, instrument.last4),
        ),
      ),
    db
      .select({ attempt, mail: sql<string | null>`null` })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          sameCard(attempt, numberKey, fingerprint),
        ),
      )
      .unionAll(
        db
          .select({
            attempt: signedAttempt,
            mail: sql<string | null>`${whopPaymentData}->>'cardholderMail'`,
          })
          .from(paymentWebhooks)
          .where(
            and(
              sql`left(${paymentWebhooks.providerEventId}, 5) = 'whop_'`,
              inArray(paymentWebhooks.eventType, [
                "payment_intent.payment_failed",
                "invoice.payment_failed",
              ]),
              sameCard(signedAttempt, numberKey, fingerprint),
            ),
          ),
      ),
  ]);
  const names: CardholderNameEvidence[] = [
    {
      rawName: evidence.cardholderName,
      tokens: evidence.cardholderTokens,
      key: evidence.cardholderKey,
    },
  ];
  for (const row of signed) {
    const parsed = signedRowSchema.safeParse(row);
    if (!parsed.success) {
      continue;
    }
    const { card, name, created, attempted, paid } = parsed.data;
    const at =
      paymentEvidenceDate(paid ?? attempted ?? created) ?? row.receivedAt;
    if (at <= observedAt && whopCardNumberKey(card) === numberKey) {
      names.push({ rawName: name });
    }
  }
  for (const row of failed) {
    const parsed = whopAttemptEvidenceSchema.safeParse(row.attempt);
    if (
      parsed.success &&
      Date.parse(parsed.data.attemptedAt) <= observedAt.getTime()
    ) {
      names.push({
        rawName: row.mail
          ? decryptWhopAttemptMailEvidence(row.mail)?.name
          : undefined,
        tokens: parsed.data.cardholderTokens,
        key: parsed.data.cardholderKey,
      });
    }
  }
  return countDistinctCardholders(names);
}

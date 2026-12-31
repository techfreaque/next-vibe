import "server-only";

import { and, eq, inArray, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { PaymentProvider } from "../../enum";
import {
  decryptWhopAttemptMailEvidence,
  whopAttemptEvidenceSchema,
} from "../../providers/whop/attempt-evidence";
import { knownCountry } from "../geography";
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
import {
  whopCardNumberKeyFromValidated,
  whopFingerprintCardSchema,
} from "./whop";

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

/** The checkout metadata names the account a signed payment belongs to. */
const payerId = sql`(${whopPaymentData}->'metadata'->>'userId')`;
const payerName = sql<string | null>`(select ${users.privateName} from ${users}
  where ${users.id} = case when pg_input_is_valid(${payerId}, 'uuid') then ${payerId}::uuid end)`;

export interface CardUse {
  /** People behind the names typed for the card. */
  cardholderNames: number;
  billingCountries: number;
}

/** How one card number was used across all accounts up to a moment. */
export async function loadWhopCardUse(
  evidence: CardPaymentEvidence | undefined,
  accountName: string | null | undefined,
  observedAt: Date,
): Promise<CardUse> {
  // Same card number: declines often arrive without expiry, so the full
  // instrument key would miss them. Rows stored before cardNumberKey existed
  // still match by their full fingerprint.
  const instrument = evidence?.whopCard;
  if (
    !evidence?.attemptCardIdentity ||
    !instrument?.issuer_identification_number ||
    !instrument.last4
  ) {
    return { cardholderNames: 0, billingCountries: 0 };
  }
  const numberKey = evidence.attemptCardIdentity;
  const fingerprint = evidence.cardIdentity;
  const attempt = sql`${paymentTransactions.metadata}->'whopAttempt'`;
  const signedAttempt = sql`${whopPaymentData}->'whopAttempt'`;
  const [signed, failed] = await Promise.all([
    db
      .select({
        card: sql`${whopCard}`,
        name: sql<string | null>`${whopBillingAddress}->>'name'`,
        country: sql<string | null>`${whopBillingAddress}->>'country'`,
        accountName: payerName,
        created: sql<string | null>`${whopPaymentData}->>'created_at'`,
        attempted: sql<
          string | null
        >`${whopPaymentData}->>'last_payment_attempt_at'`,
        paid: sql<string | null>`${whopPaymentData}->>'paid_at'`,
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
      .select({
        attempt,
        mail: sql<string | null>`null`,
        accountName: sql<string | null>`${users.privateName}`,
      })
      .from(paymentTransactions)
      .leftJoin(users, eq(users.id, paymentTransactions.userId))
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
            accountName: sql<string | null>`${users.privateName}`,
          })
          .from(paymentWebhooks)
          // A stored decline carries no metadata, only its payment id.
          .leftJoin(
            paymentTransactions,
            and(
              eq(paymentTransactions.provider, PaymentProvider.WHOP),
              eq(
                paymentTransactions.providerPaymentIntentId,
                sql`${whopPaymentData}->>'id'`,
              ),
            ),
          )
          .leftJoin(users, eq(users.id, paymentTransactions.userId))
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
      accountName,
    },
  ];
  const countries = new Set([knownCountry(evidence.country)]);
  for (const row of signed) {
    const at =
      paymentEvidenceDate(row.paid ?? row.attempted ?? row.created) ??
      row.receivedAt;
    if (at > observedAt) {
      continue;
    }
    // The projected ->> fields are SQL text. Only the JSON card needs parsing.
    const card = whopFingerprintCardSchema.safeParse(row.card);
    if (
      card.success &&
      whopCardNumberKeyFromValidated(card.data) === numberKey
    ) {
      names.push({ rawName: row.name, accountName: row.accountName });
      countries.add(knownCountry(row.country));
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
        accountName: row.accountName,
      });
    }
  }
  countries.delete(null);
  return {
    cardholderNames: countDistinctCardholders(names),
    billingCountries: countries.size,
  };
}

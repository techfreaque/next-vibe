import "server-only";

import { eq, inArray, isNotNull, not, or, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { paymentDisputes, paymentRefunds } from "@/payment/db";
import { cardPaymentBlockDecisions } from "@/payment/risk/card-block/db";
import { findBlockedCardPaymentAnchors } from "@/payment/risk/card-block/state";
import { subscriptions } from "@/subscription/db";
import {
  NON_CHURN_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "@/subscription/enum";

import type { ReaderGroup } from "../write/reader-group";

/** Paying right now, also when the plan is set to end or a payment is late. */
const RUNNING = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.PAST_DUE,
] as const;
/** A checkout that never became a plan is not here: that reader never had one. */
const ENDED = [
  SubscriptionStatus.CANCELED,
  SubscriptionStatus.PAUSED,
  SubscriptionStatus.UNPAID,
] as const;

const address = sql<string>`lower(btrim(${users.email}))`;

const keys = (rows: { key: string }[]): Set<string> =>
  new Set(rows.map(({ key }) => key));

/**
 * Sorts readers by their plan at this moment, by address: with several
 * accounts on one address a running plan wins over an ended one. Returns null
 * for people who get no newsletter at all: blocked accounts, card disputes,
 * issuer alerts and payments refunded as fraud on any account of the address.
 * Only the few accounts with a plan or a block are read, never the audience.
 */
export async function loadReaderGroups(): Promise<
  (key: string) => ReaderGroup | null
> {
  const plans = (where: SQL | undefined): Promise<{ key: string }[]> =>
    db
      .selectDistinct({ key: address })
      .from(subscriptions)
      .innerJoin(users, eq(subscriptions.userId, users.id))
      .where(where);
  const decided = await db
    .selectDistinct({ userId: cardPaymentBlockDecisions.userId })
    .from(cardPaymentBlockDecisions)
    .where(isNotNull(cardPaymentBlockDecisions.userId));
  const cardBlocked = (
    await findBlockedCardPaymentAnchors({
      userIds: decided.flatMap(({ userId }) => (userId ? [userId] : [])),
    })
  ).flatMap(({ userId }) => (userId ? [userId] : []));
  const [running, ended, ...excluded] = await Promise.all([
    plans(inArray(subscriptions.status, [...RUNNING])),
    plans(inArray(subscriptions.status, [...ENDED])),
    plans(
      inArray(subscriptions.cancellationTrigger, [
        ...NON_CHURN_CANCELLATION_TRIGGERS,
      ]),
    ),
    db
      .select({ key: address })
      .from(users)
      .where(
        or(
          eq(users.isBanned, true),
          not(users.isActive),
          cardBlocked.length ? inArray(users.id, cardBlocked) : undefined,
        ),
      ),
    db
      .select({ key: address })
      .from(paymentDisputes)
      .innerJoin(users, eq(paymentDisputes.userId, users.id)),
    db
      .select({ key: address })
      .from(paymentRefunds)
      .innerJoin(users, eq(paymentRefunds.userId, users.id))
      .where(
        sql`(${paymentRefunds.metadata}->>'issuerAlert')::boolean is true`,
      ),
  ]);
  const active = keys(running);
  const churned = keys(ended);
  const none = keys(excluded.flat());
  return (key) =>
    none.has(key)
      ? null
      : active.has(key)
        ? "active"
        : churned.has(key)
          ? "churned"
          : "never";
}

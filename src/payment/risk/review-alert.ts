import "server-only";

import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";

import { paymentTransactions } from "../db";
import { PaymentAlertEvent } from "./alert/enum";
import type { PaymentAlertFacts } from "./alert/facts";
import { METHOD_REVIEW_WINDOW_MS } from "./attempt-rules";

/** Why a person has to decide on a payment. One alert per payment and reason. */
type RiskReviewReason =
  | "clearScore"
  | "cardTesting"
  | "issuerFlag"
  | "methodVelocity";

const claimKeys: Record<RiskReviewReason, string> = {
  clearScore: "riskReviewAlertedAt",
  cardTesting: "cardTestingAlertedAt",
  issuerFlag: "issuerFlagReviewedAt",
  methodVelocity: "methodVelocityAlertedAt",
};

const reviewEvents = {
  clearScore: PaymentAlertEvent.FRAUD_RULE,
  cardTesting: PaymentAlertEvent.FRAUD_RULE,
  issuerFlag: PaymentAlertEvent.FLAGGED,
  methodVelocity: PaymentAlertEvent.MANY_METHODS,
} as const;

export interface RiskReviewAlertInput extends Pick<
  PaymentAlertFacts,
  "paymentIds" | "returning" | "flaggedBy"
> {
  /** The payment that led to the alert. Its row owns the claim. */
  paymentId: string;
  userId: string;
  reason: RiskReviewReason;
}

/**
 * Ask for a decision on a captured payment that no approved rule refunds on
 * its own. The payment row owns the claim, so webhook redeliveries and later
 * re-scoring ask once.
 */
export async function sendRiskReviewAlert(
  input: RiskReviewAlertInput,
  logger: EndpointLogger,
): Promise<boolean> {
  const key = claimKeys[input.reason];
  const payment = paymentTransactions;
  const claimed = await db.transaction(async (tx) => {
    if (input.reason === "methodVelocity") {
      // Different provider events on one account can reach the same window
      // concurrently, even when they belong to separate checkout rows.
      await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, input.userId))
        .for("no key update");
      const [recent] = await tx
        .select({ id: payment.id })
        .from(payment)
        .where(
          and(
            eq(payment.userId, input.userId),
            gte(
              sql`(${payment.metadata}->>${key}::text)::timestamptz`,
              new Date(Date.now() - METHOD_REVIEW_WINDOW_MS).toISOString(),
            ),
          ),
        )
        .limit(1);
      if (recent) {
        return undefined;
      }
    }
    const [row] = await tx
      .update(payment)
      .set({
        metadata: sql`coalesce(${payment.metadata}, '{}'::jsonb) || jsonb_build_object(${key}::text, now())`,
      })
      .where(
        and(
          eq(payment.id, input.paymentId),
          input.reason === "methodVelocity"
            ? eq(payment.userId, input.userId)
            : sql`not (coalesce(${payment.metadata}, '{}'::jsonb) ? ${key}::text)`,
        ),
      )
      .returning({ id: payment.id });
    return row;
  });
  if (!claimed) {
    return false;
  }
  const now = new Date();
  await AlertCasesRepository.raise(
    {
      kind: AlertKind.PAYMENT,
      key: input.userId,
      severity: input.paymentIds.length ? 2 : 1,
      causes: [`${input.reason}:${input.paymentId}`],
      facts: {
        event: reviewEvents[input.reason],
        at: now.toISOString(),
        userId: input.userId,
        paymentIds: input.paymentIds,
        ...(input.returning && { returning: input.returning }),
        ...(input.flaggedBy && { flaggedBy: input.flaggedBy }),
      } satisfies PaymentAlertFacts,
    },
    logger,
    now,
    // The attempt that led here is stored after its webhook was handled.
    input.reason === "methodVelocity" ? "next-check" : "now",
  );
  return true;
}

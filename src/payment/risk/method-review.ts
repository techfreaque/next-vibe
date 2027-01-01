import "server-only";

import { and, eq, gte } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions } from "../db";
import { PaymentStatus } from "../enum";
import {
  detectPaymentMethodVelocity,
  METHOD_REVIEW_WINDOW_MS,
} from "./attempt-rules";
import { sendRiskReviewAlert } from "./review-alert";
import {
  findWhopAttemptOwner,
  loadAccountWhopMethodAttempts,
  readWhopMethodAttempt,
} from "./whop-attempts";

export async function reviewWhopPaymentMethods(
  body: string,
  logger: EndpointLogger,
): Promise<void> {
  const now = new Date();
  const current = readWhopMethodAttempt(body, now, "");
  if (!current?.method) {
    return;
  }
  const owner = await findWhopAttemptOwner(current);
  if (!owner) {
    return;
  }
  const since = new Date(now.getTime() - METHOD_REVIEW_WINDOW_MS);
  const recent = await loadAccountWhopMethodAttempts(owner.userId, since, now);
  if (!detectPaymentMethodVelocity([...recent, current], now)) {
    return;
  }

  const paid = await db
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, owner.userId),
        eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
        gte(paymentTransactions.createdAt, since),
      ),
    );
  await sendRiskReviewAlert(
    {
      ...owner,
      reason: "methodVelocity",
      paymentIds: paid.map(({ id }) => id),
    },
    logger,
  );
}

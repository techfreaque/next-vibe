import "server-only";

import {
  and,
  asc,
  count,
  eq,
  inArray,
  ne,
  notExists,
  notInArray,
  sql,
} from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { PaymentRiskLevel } from "../enum";
import { collectPaymentRiskFacts } from "../facts";
import {
  CARD_PAYMENT_METHODS,
  loadWhopEvidence,
  WHOP_PAID_EVIDENCE_EVENTS,
  WHOP_PAYMENT_PREFIX,
  whopPaymentMethod,
} from "../provider-evidence";
import { PAYMENT_RISK_RULES_VERSION, scorePaymentRisk } from "../rules";
import { paymentRiskBackfillAssessments } from "./db";
import type {
  PaymentRiskBackfillRequest,
  PaymentRiskBackfillResponse,
} from "./definition";
import type { PaymentRiskBackfillT } from "./i18n";

export async function runPaymentRiskBackfill(
  { limit }: PaymentRiskBackfillRequest,
  logger: EndpointLogger,
  t: PaymentRiskBackfillT,
): Promise<ResponseType<PaymentRiskBackfillResponse>> {
  const payment = paymentTransactions;
  const historical = paymentRiskBackfillAssessments;
  const rulesVersion = PAYMENT_RISK_RULES_VERSION;
  const remaining = and(
    eq(payment.provider, PaymentProvider.WHOP),
    inArray(payment.status, [PaymentStatus.SUCCEEDED, PaymentStatus.REFUNDED]),
    ne(payment.mode, CheckoutMode.SETUP),
    // Whop's legacy deliveries sometimes omitted the method. Explicitly
    // identified non-card payments are outside the card-risk cohort.
    notExists(
      db
        .select({ id: paymentWebhooks.id })
        .from(paymentWebhooks)
        .where(
          and(
            eq(
              paymentWebhooks.providerEventId,
              sql`${WHOP_PAYMENT_PREFIX} || ${payment.providerPaymentIntentId}`,
            ),
            inArray(paymentWebhooks.eventType, WHOP_PAID_EVIDENCE_EVENTS),
            notInArray(whopPaymentMethod, CARD_PAYMENT_METHODS),
          ),
        ),
    ),
    notExists(
      db
        .select({ id: historical.paymentTransactionId })
        .from(historical)
        .where(
          and(
            eq(historical.paymentTransactionId, payment.id),
            eq(historical.rulesVersion, rulesVersion),
          ),
        ),
    ),
  );

  try {
    const rows = await db
      .select()
      .from(payment)
      .where(remaining)
      .orderBy(asc(payment.createdAt), asc(payment.id))
      .limit(limit);
    const evidence = await loadWhopEvidence(
      rows.flatMap(({ providerPaymentIntentId }) =>
        providerPaymentIntentId ? [providerPaymentIntentId] : [],
      ),
    );

    let scored = 0;
    for (const row of rows) {
      const provider = row.providerPaymentIntentId
        ? evidence.get(row.providerPaymentIntentId)
        : undefined;
      const result = await collectPaymentRiskFacts(
        row,
        provider ?? {},
        logger,
        {
          historical: true,
        },
      );
      if (!result) {
        continue;
      }
      const { action: suggestedAction, ...assessment } = scorePaymentRisk(
        result.facts,
      );
      const inserted = await db
        .insert(historical)
        .values({
          paymentTransactionId: row.id,
          rulesVersion,
          ...assessment,
          suggestedAction,
          attemptActivity: result.attemptActivity,
          providerEvidence: provider !== undefined,
          accountKnown: result.accountKnown,
          paidAt: result.paidAt,
        })
        .onConflictDoNothing({
          target: [historical.paymentTransactionId, historical.rulesVersion],
        })
        .returning({ id: historical.paymentTransactionId });
      scored += inserted.length;
    }

    const [levels, [pending]] = await Promise.all([
      db
        .select({ level: historical.level, total: count() })
        .from(historical)
        .where(eq(historical.rulesVersion, rulesVersion))
        .groupBy(historical.level),
      db.select({ total: count() }).from(payment).where(remaining),
    ]);
    const totals = new Map(levels.map(({ level, total }) => [level, total]));
    return success({
      rulesVersion,
      scored,
      remaining: pending?.total ?? 0,
      low: totals.get(PaymentRiskLevel.LOW) ?? 0,
      highUnclear: totals.get(PaymentRiskLevel.HIGH_UNCLEAR) ?? 0,
      clear: totals.get(PaymentRiskLevel.CLEAR) ?? 0,
    });
  } catch (error) {
    logger.error(
      "Historical payment risk assessment failed",
      parseError(error),
    );
    return fail({
      message: t("post.errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

import "server-only";

import {
  and,
  desc,
  eq,
  exists,
  inArray,
  isNull,
  notExists,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ipNetworkLookup } from "@/leads/geo/asn/lookup";

import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../../checkout/risk-hold";
import { paymentRefunds, paymentTransactions } from "../../db";
import { PaymentProvider } from "../../enum";
import { cardPaymentBlockDecisions } from "../card-block/db";
import { resolveRelatedCardPaymentAnchors } from "../card-identity/resolver";
import { paymentRiskAssessments } from "../db";
import { paymentHoldReviews } from "../hold-review/db";
import { HoldOutcome, HoldReason } from "../hold-review/enum";
import { loadSignupNetwork } from "../signup-evidence";
import {
  dossierPageSize,
  type DossierRequest,
  type DossierResponse,
} from "./definition";
import {
  assessmentSchema,
  blockReasonSchema,
  failureCodeSchema,
} from "./evidence";
import type { DossierT } from "./i18n";
import { loadStripeAttempts, loadWhopAttempts } from "./provider-attempts";

export class PaymentAttemptDossierRepository {
  static async get(
    { userId, page }: DossierRequest,
    logger: EndpointLogger,
    t: DossierT,
  ): Promise<ResponseType<DossierResponse>> {
    try {
      const [user] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, userId));
      if (!user) {
        return fail({
          message: t("error.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const payment = paymentTransactions;
      const risk = paymentRiskAssessments;
      const block = cardPaymentBlockDecisions;
      const hold = paymentHoldReviews;
      const other = alias(payment, "other_payment");
      const [rows, [blockRow], related, lookup] = await Promise.all([
        db
          .select({
            id: payment.id,
            provider: payment.provider,
            checkout: payment.providerSessionId,
            status: payment.status,
            amount: payment.amount,
            currency: payment.currency,
            createdAt: payment.createdAt,
            latestFailureCode: payment.failureCode,
            declinedBeforePayment: exists(
              db
                .select({ id: hold.id })
                .from(hold)
                .where(
                  and(
                    eq(hold.paymentTransactionId, payment.id),
                    eq(hold.reason, HoldReason.HIGH_RISK_OFFER),
                    inArray(hold.outcome, [
                      HoldOutcome.VOIDED,
                      HoldOutcome.RELEASED_BEFORE_CAPTURE,
                    ]),
                  ),
                ),
            ).mapWith(Boolean),
            // A provider event cannot be assigned to two plausible owners.
            intent: sql<string | null>`case when ${notExists(
              db
                .select({ id: other.id })
                .from(other)
                .where(
                  and(
                    eq(other.provider, payment.provider),
                    eq(
                      other.providerPaymentIntentId,
                      payment.providerPaymentIntentId,
                    ),
                    sql`${other.userId} is distinct from ${payment.userId}`,
                  ),
                ),
            )}
            then ${payment.providerPaymentIntentId} end`,
            assessment: {
              score: risk.score,
              level: risk.level,
              action: risk.action,
              assessedAt: risk.assessedAt,
              reasons: sql`(select coalesce(jsonb_agg(
              jsonb_build_object('code', item->'code', 'points', item->'points')
              order by position), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(${risk.signals}) = 'array'
                then ${risk.signals} else '[]'::jsonb end) with ordinality as signal(item, position))`,
            },
          })
          .from(payment)
          .leftJoin(risk, eq(risk.paymentTransactionId, payment.id))
          .where(
            and(eq(payment.userId, user.id), isNull(payment.deletedUserRef)),
          )
          .orderBy(desc(payment.createdAt), desc(payment.id))
          .limit(dossierPageSize + 1)
          .offset((page - 1) * dossierPageSize),
        db
          .select({
            blocked: block.blocked,
            reason: block.reason,
            decidedAt: block.decidedAt,
          })
          .from(block)
          .where(eq(block.userId, user.id))
          .orderBy(desc(block.decidedAt), desc(block.blocked), desc(block.id))
          .limit(1),
        resolveRelatedCardPaymentAnchors(user.id, logger),
        ipNetworkLookup(logger),
      ]);

      const selected = rows.slice(0, dossierPageSize);
      const intents = (
        provider: typeof PaymentProvider.WHOP | typeof PaymentProvider.STRIPE,
      ): string[] => [
        ...new Set(
          selected.flatMap((row) =>
            row.provider === provider && row.intent ? [row.intent] : [],
          ),
        ),
      ];
      const refund = paymentRefunds;
      const [whop, stripe, refunds, relatedUsers, signupNetwork] =
        await Promise.all([
          loadWhopAttempts(
            intents(PaymentProvider.WHOP),
            lookup,
            selected.flatMap(({ provider, checkout, intent }) =>
              provider === PaymentProvider.WHOP && checkout && !intent
                ? [checkout]
                : [],
            ),
          ),
          loadStripeAttempts(intents(PaymentProvider.STRIPE)),
          selected.length
            ? db
                .select({
                  id: refund.id,
                  transactionId: refund.transactionId,
                  status: refund.status,
                })
                .from(refund)
                .where(
                  and(
                    eq(refund.userId, user.id),
                    inArray(
                      refund.transactionId,
                      selected.map(({ id }) => id),
                    ),
                  ),
                )
                .orderBy(desc(refund.createdAt), desc(refund.id))
            : [],
          related.userIds.length || related.networkUserIds.length
            ? db
                .select({ id: users.id })
                .from(users)
                .where(
                  inArray(users.id, [
                    ...related.userIds,
                    ...related.networkUserIds,
                  ]),
                )
                .orderBy(users.id)
            : [],
          loadSignupNetwork(user.id, lookup),
        ]);

      return success({
        targetUserId: user.id,
        signupNetwork,
        currentPage: page,
        hasMore: rows.length > dossierPageSize,
        relatedUserIds: relatedUsers.map(({ id }) => id),
        block: blockRow
          ? {
              blocked: blockRow.blocked,
              reason: blockReasonSchema.safeParse(blockRow.reason).data ?? null,
              decidedAt: blockRow.decidedAt.toISOString(),
            }
          : null,
        payments: selected.map((row) => {
          const attempts =
            row.provider === PaymentProvider.WHOP
              ? whop
              : row.provider === PaymentProvider.STRIPE
                ? stripe
                : undefined;
          const attemptKey =
            row.intent ??
            (row.provider === PaymentProvider.WHOP ? row.checkout : null);
          const providerAttempts =
            attempts && attemptKey ? (attempts.get(attemptKey) ?? []) : [];
          const paid = providerAttempts.find(
            (attempt) => attempt.status === "paid",
          );
          return {
            id: row.id,
            provider: row.provider,
            status: row.status,
            amount: Number(row.amount),
            currency: row.currency,
            createdAt: row.createdAt.toISOString(),
            network: attempts
              ? ((paid ?? providerAttempts[0])?.network ?? lookup(null))
              : undefined,
            declinedBeforePayment:
              row.declinedBeforePayment ||
              row.latestFailureCode === HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
            latestFailureCode:
              failureCodeSchema.safeParse(row.latestFailureCode).data ?? null,
            assessment: row.assessment?.assessedAt
              ? {
                  score: row.assessment.score,
                  level: row.assessment.level,
                  action: row.assessment.action,
                  assessedAt: row.assessment.assessedAt.toISOString(),
                  reasons:
                    assessmentSchema.shape.reasons.element
                      .optional()
                      .catch(undefined)
                      .array()
                      .safeParse(row.assessment.reasons)
                      .data?.filter((reason) => reason !== undefined) ?? [],
                }
              : null,
            providerAttempts,
            refunds: refunds
              .filter(({ transactionId }) => transactionId === row.id)
              .map(({ id, status }) => ({ id, status })),
          };
        }),
      });
    } catch (error) {
      // Driver errors can include query parameters. Keep only the error class.
      logger.error("Payment attempt dossier could not load", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
      return fail({
        message: t("error.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

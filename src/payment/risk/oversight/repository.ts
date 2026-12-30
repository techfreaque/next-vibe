import "server-only";

import { and, asc, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  coveredDays,
  type Scalar,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { apiUnlockVerifications } from "@/api-keys/unlock/db";
import {
  ApiVerificationKind,
  ApiVerificationStatus,
} from "@/api-keys/unlock/enum";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider } from "@/payment/enum";

import { paymentRiskAppeals } from "../appeal/db";
import { RefundAppealStatus } from "../appeal/enum";
import { paymentAttemptActivitySchema } from "../attempt-rules";
import { paymentRiskAssessments } from "../db";
import { paymentHoldReviews } from "../hold-review/db";
import {
  manuallyBookableRefundStatuses,
  protectiveRefundCases,
  protectiveRefundPayments,
} from "../protective-refund/db";
import {
  oversightDisputeSchema,
  type PaymentRiskOversightRequest,
  type PaymentRiskOversightResponse,
} from "./definition";
import { oversightDisputesQuery } from "./disputes";
import { OversightView } from "./enum";
import { describeOversightSignal } from "./evidence";
import type { PaymentRiskOversightT } from "./i18n";
import { paymentRiskDashboard } from "./layout";

const holdDecisionMs = sql<
  number | null
>`case when ${paymentHoldReviews.authorizedAt} is not null then greatest(
  0, extract(epoch from (${paymentHoldReviews.decidedAt} - ${paymentHoldReviews.authorizedAt})) * 1000
)::double precision end`;

type HoldSummary = NonNullable<
  PaymentRiskOversightResponse["payments"][number]["hold"]
>;

/** Latest review-hold decision per payment (a checkout can see retries). */
async function loadLatestHolds(
  transactionIds: string[],
): Promise<Map<string, HoldSummary>> {
  const holds = new Map<string, HoldSummary>();
  if (transactionIds.length === 0) {
    return holds;
  }
  const rows = await db
    .select({
      transactionId: paymentHoldReviews.paymentTransactionId,
      decision: paymentHoldReviews.decision,
      reason: paymentHoldReviews.reason,
      outcome: paymentHoldReviews.outcome,
      decidedAt: paymentHoldReviews.decidedAt,
      decisionMs: holdDecisionMs,
    })
    .from(paymentHoldReviews)
    .where(inArray(paymentHoldReviews.paymentTransactionId, transactionIds))
    .orderBy(desc(paymentHoldReviews.decidedAt));
  for (const { transactionId, ...hold } of rows) {
    if (transactionId && !holds.has(transactionId)) {
      holds.set(transactionId, hold);
    }
  }
  return holds;
}

export class PaymentRiskOversightRepository {
  static async openDashboard(
    data: PaymentRiskOversightRequest,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: PaymentRiskOversightT,
  ): Promise<ResponseType<PaymentRiskOversightResponse>> {
    if (data.figures?.length) {
      try {
        const requestedRange = data.lifetime ? undefined : data.range;
        const { timing, since } = await this.holdTiming(requestedRange);
        const range =
          requestedRange ??
          (since ? { from: since, to: new Date() } : undefined);
        const figure = (value: number | undefined): Scalar => ({
          kind: "scalar",
          unit: { kind: "duration", scale: "ms" },
          current:
            value === undefined
              ? { value: null, state: "missing" }
              : { value, state: "ready" },
          baseline: null,
          range: range && coveredDays(range),
          note: t("holdTiming"),
          better: "lower",
        });
        return success({
          resultView: data.view,
          currentPage: data.page,
          hasMore: false,
          holdTiming: timing,
          payments: [],
          disputes: [],
          idAppeals: [],
          refundAppeals: [],
          cryptoRefunds: [],
          medianHoldDuration: wantsFigure(data.figures, "medianHoldDuration")
            ? figure(timing?.medianMs)
            : undefined,
          slowestHoldDuration: wantsFigure(data.figures, "slowestHoldDuration")
            ? figure(timing?.slowestMs)
            : undefined,
        });
      } catch (error) {
        logger.error("Failed to read payment hold timing", parseError(error));
        return fail({
          message: t("error.server"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }
    const report = await this.list(data, locale, logger, t);
    if (!report.success || data.view !== OversightView.PAYMENTS) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: paymentRiskDashboard,
      title: t("holdTiming"),
      companyId: null,
      canShare: false,
      range: data.range,
      defaultSourceParams: { lifetime: true },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, dashboardView: dashboard.data.view })
      : dashboard;
  }

  private static async holdTiming(
    range?: PaymentRiskOversightRequest["range"],
  ): Promise<{
    timing: PaymentRiskOversightResponse["holdTiming"];
    since: Date | null;
  }> {
    const [row] = await db
      .select({
        medianMs: sql<
          number | null
        >`percentile_cont(0.5) within group (order by ${holdDecisionMs})`,
        slowestMs: sql<number | null>`max(${holdDecisionMs})`,
        since:
          sql<Date | null>`min(${paymentHoldReviews.decidedAt}) filter (where ${paymentHoldReviews.authorizedAt} is not null)`.mapWith(
            paymentHoldReviews.decidedAt,
          ),
      })
      .from(paymentHoldReviews)
      .where(
        range &&
          and(
            gte(paymentHoldReviews.decidedAt, range.from),
            lt(paymentHoldReviews.decidedAt, range.to),
          ),
      );
    return {
      timing:
        row && row.medianMs !== null && row.slowestMs !== null
          ? { medianMs: row.medianMs, slowestMs: row.slowestMs }
          : null,
      since: row?.since ?? null,
    };
  }

  static async list(
    { view, page, limit, search }: PaymentRiskOversightRequest,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: PaymentRiskOversightT,
  ): Promise<ResponseType<PaymentRiskOversightResponse>> {
    const offset = (page - 1) * limit;
    const response: PaymentRiskOversightResponse = {
      resultView: view,
      currentPage: page,
      hasMore: false,
      payments: [],
      holdTiming: null,
      disputes: [],
      idAppeals: [],
      refundAppeals: [],
      cryptoRefunds: [],
    };

    try {
      switch (view) {
        case OversightView.PAYMENTS: {
          const risk = paymentRiskAssessments;
          const payment = paymentTransactions;
          const rows = await db
            .select({
              paymentTransactionId: risk.paymentTransactionId,
              score: risk.score,
              level: risk.level,
              action: risk.action,
              signals: risk.signals,
              attemptActivity: risk.attemptActivity,
              assessedAt: risk.assessedAt,
              provider: payment.provider,
              amount: payment.amount,
              currency: payment.currency,
            })
            .from(risk)
            .innerJoin(payment, eq(payment.id, risk.paymentTransactionId))
            .orderBy(desc(risk.assessedAt), desc(risk.paymentTransactionId))
            .limit(limit + 1)
            .offset(offset);
          response.holdTiming = (await this.holdTiming()).timing;
          response.hasMore = rows.length > limit;
          const holds = await loadLatestHolds(
            rows.slice(0, limit).map((row) => row.paymentTransactionId),
          );
          response.payments = rows.slice(0, limit).map((row) => ({
            ...row,
            hold: holds.get(row.paymentTransactionId) ?? null,
            amount: Number(row.amount),
            attemptActivity:
              row.provider === PaymentProvider.WHOP
                ? (paymentAttemptActivitySchema.safeParse(row.attemptActivity)
                    .data ?? null)
                : null,
            signals: row.signals.map((signal) =>
              describeOversightSignal(signal, locale),
            ),
          }));
          break;
        }
        case OversightView.DISPUTES: {
          const { rows } = await db.execute(
            oversightDisputesQuery(
              limit + 1,
              offset,
              search ? { term: search, locale } : undefined,
            ),
          );
          const disputes = z.array(oversightDisputeSchema).safeParse(rows);
          if (!disputes.success) {
            logger.error(
              "Payment risk oversight dispute rows did not match the response schema",
              {
                fields: disputes.error.issues.map((issue) =>
                  issue.path.join("."),
                ),
              },
            );
            return fail({
              message: t("error.server"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          response.hasMore = disputes.data.length > limit;
          response.disputes = disputes.data.slice(0, limit);
          break;
        }
        case OversightView.ID_APPEALS: {
          const verification = apiUnlockVerifications;
          const rows = await db
            .select({
              id: verification.id,
              userId: verification.userId,
              status: verification.status,
              submittedAt: verification.createdAt,
              decidedAt: verification.decidedAt,
            })
            .from(verification)
            .where(eq(verification.kind, ApiVerificationKind.APPEAL))
            .orderBy(
              desc(
                sql`${verification.status} = ${ApiVerificationStatus.PENDING}`,
              ),
              desc(verification.createdAt),
              desc(verification.id),
            )
            .limit(limit + 1)
            .offset(offset);
          response.hasMore = rows.length > limit;
          response.idAppeals = rows.slice(0, limit);
          break;
        }
        case OversightView.REFUND_APPEALS: {
          const appeal = paymentRiskAppeals;
          const rows = await db
            .select({
              id: appeal.id,
              userId: appeal.userId,
              deletedUserRef: appeal.deletedUserRef,
              paymentTransactionId: appeal.paymentTransactionId,
              status: appeal.status,
              submittedAt: appeal.createdAt,
              decidedAt: appeal.decidedAt,
            })
            .from(appeal)
            .where(
              sql`${appeal.status} <> ${RefundAppealStatus.PENDING} or ${appeal.verificationId} is not null`,
            )
            .orderBy(
              desc(sql`${appeal.status} = ${RefundAppealStatus.PENDING}`),
              desc(appeal.createdAt),
              desc(appeal.id),
            )
            .limit(limit + 1)
            .offset(offset);
          response.hasMore = rows.length > limit;
          response.refundAppeals = rows.slice(0, limit);
          break;
        }
        case OversightView.CRYPTO_REFUNDS: {
          const refund = protectiveRefundPayments;
          const payment = paymentTransactions;
          const rows = await db
            .select({
              paymentTransactionId: refund.paymentId,
              userId: payment.userId,
              amount: payment.amount,
              currency: payment.currency,
              openedAt: protectiveRefundCases.createdAt,
            })
            .from(refund)
            .innerJoin(payment, eq(payment.id, refund.paymentId))
            .innerJoin(
              protectiveRefundCases,
              eq(protectiveRefundCases.id, refund.caseId),
            )
            .where(
              and(
                eq(payment.provider, PaymentProvider.NOWPAYMENTS),
                inArray(refund.status, manuallyBookableRefundStatuses),
              ),
            )
            .orderBy(
              asc(protectiveRefundCases.createdAt),
              asc(refund.paymentId),
            )
            .limit(limit + 1)
            .offset(offset);
          response.hasMore = rows.length > limit;
          response.cryptoRefunds = rows
            .slice(0, limit)
            .map((row) => ({ ...row, amount: Number(row.amount) }));
          break;
        }
      }
      return success(response);
    } catch (error) {
      logger.error("Payment risk oversight could not load its listing", {
        view,
        error: parseError(error),
      });
      return fail({
        message: t("error.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

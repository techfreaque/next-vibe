import "server-only";

import { createHash } from "node:crypto";

import { and, desc, eq, gt, isNotNull, ne, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { isPersonReviewPlatform } from "@/api-keys/unlock/constants";
import {
  apiUnlockCodes,
  apiUnlockReviewFiles,
  apiUnlockVerifications,
} from "@/api-keys/unlock/db";
import {
  ApiVerificationKind,
  ApiVerificationReviewer,
} from "@/api-keys/unlock/enum";
import { scopedTranslation as identityTranslation } from "@/api-keys/unlock/i18n";
import {
  decodeUpload,
  readSelfieWithCode,
  sniffUpload,
} from "@/api-keys/unlock/repository";
import { sendRefundAppealReviewNotice } from "@/api-keys/unlock/review-mail";
import { issueSelfieCode } from "@/api-keys/unlock/status";
import { paymentTransactions } from "@/payment/db";
import { paymentRiskAssessments } from "@/payment/risk/db";
import { PaymentRiskAction } from "@/payment/risk/enum";

import { protectiveRefundPayments } from "../protective-refund/db";
import { loadRefundAppealCard } from "./card-evidence";
import { REFUND_APPEAL_PAGE_SIZE } from "./constants";
import { paymentRiskAppeals } from "./db";
import type {
  CustomerRefundAppealsGetRequest,
  CustomerRefundAppealsGetResponse,
  RefundAppealPostRequest,
  RefundAppealPostResponse,
} from "./definition";
import { RefundAppealStatus } from "./enum";
import type { RefundAppealT } from "./i18n";

export class RefundAppealRepository {
  private static readonly summary = {
    id: paymentRiskAppeals.id,
    status: paymentRiskAppeals.status,
    createdAt: paymentRiskAppeals.createdAt,
    decidedAt: paymentRiskAppeals.decidedAt,
  };

  static async list(
    user: JwtPrivatePayloadType,
    data: CustomerRefundAppealsGetRequest,
    logger: EndpointLogger,
    t: RefundAppealT,
  ): Promise<ResponseType<CustomerRefundAppealsGetResponse>> {
    try {
      const rows = await db
        .select({
          paymentTransactionId: paymentTransactions.id,
          amount: paymentTransactions.amount,
          currency: paymentTransactions.currency,
          paymentCreatedAt: paymentTransactions.createdAt,
          appeal: RefundAppealRepository.summary,
        })
        .from(paymentTransactions)
        .innerJoin(
          paymentRiskAssessments,
          eq(
            paymentRiskAssessments.paymentTransactionId,
            paymentTransactions.id,
          ),
        )
        .leftJoin(
          protectiveRefundPayments,
          eq(protectiveRefundPayments.paymentId, paymentTransactions.id),
        )
        .leftJoin(
          paymentRiskAppeals,
          and(
            eq(paymentRiskAppeals.paymentTransactionId, paymentTransactions.id),
            eq(paymentRiskAppeals.userId, user.id),
            or(
              ne(paymentRiskAppeals.status, RefundAppealStatus.PENDING),
              isNotNull(paymentRiskAppeals.verificationId),
            ),
          ),
        )
        .where(
          and(
            eq(paymentTransactions.userId, user.id),
            eq(paymentRiskAssessments.action, PaymentRiskAction.REFUNDED),
            data.caseId
              ? eq(protectiveRefundPayments.caseId, data.caseId)
              : undefined,
            data.paymentTransactionId
              ? eq(paymentTransactions.id, data.paymentTransactionId)
              : undefined,
          ),
        )
        .orderBy(
          desc(paymentRiskAssessments.assessedAt),
          desc(paymentTransactions.id),
        )
        .limit(REFUND_APPEAL_PAGE_SIZE + 1)
        .offset((data.page - 1) * REFUND_APPEAL_PAGE_SIZE);
      const challenge =
        data.paymentTransactionId && rows[0] && !rows[0].appeal
          ? await issueSelfieCode(user.id)
          : null;
      return success({
        payments: rows.slice(0, REFUND_APPEAL_PAGE_SIZE),
        currentPage: data.page,
        hasMore: rows.length > REFUND_APPEAL_PAGE_SIZE,
        selfieCode: challenge
          ? {
              code: challenge.code,
              expiresAt: challenge.expiresAt.toISOString(),
            }
          : null,
      });
    } catch (error) {
      logger.error(
        "Protective refund appeal customer list failed",
        databaseFailureDiagnostics(
          error instanceof Error ? error : parseError(error),
        ),
      );
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async submit(
    user: JwtPrivatePayloadType,
    data: RefundAppealPostRequest,
    logger: EndpointLogger,
    t: RefundAppealT,
    locale: CountryLanguage,
    platform: Platform,
  ): Promise<ResponseType<RefundAppealPostResponse>> {
    if (!isPersonReviewPlatform(platform)) {
      return fail({
        message: t("errors.webOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!data.biometricConsent) {
      return fail({
        message: t("errors.validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const { t: identityT } = identityTranslation.scopedT(locale);
    try {
      const eligiblePayment = and(
        eq(paymentTransactions.id, data.paymentTransactionId),
        eq(paymentTransactions.userId, user.id),
        eq(paymentRiskAssessments.action, PaymentRiskAction.REFUNDED),
      );
      const [payment] = await db
        .select({
          provider: paymentTransactions.provider,
          providerPaymentIntentId: paymentTransactions.providerPaymentIntentId,
        })
        .from(paymentTransactions)
        .innerJoin(
          paymentRiskAssessments,
          eq(
            paymentRiskAssessments.paymentTransactionId,
            paymentTransactions.id,
          ),
        )
        .where(eligiblePayment);
      const ineligible = fail({
        message: t("errors.ineligible"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      if (!payment) {
        return ineligible;
      }

      const document = decodeUpload(data.document);
      const documentKind = document && sniffUpload(document, true);
      if (!document || !documentKind) {
        return fail({
          message: identityT("submit.errors.badDocument"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const selfieCheck = await readSelfieWithCode(
        user.id,
        data.selfie,
        new Date(),
      );
      const card = selfieCheck.ok
        ? await loadRefundAppealCard(payment, logger)
        : null;
      const result = await db.transaction(async (tx) => {
        const [eligible] = await tx
          .select({ id: paymentTransactions.id })
          .from(paymentTransactions)
          .innerJoin(
            paymentRiskAssessments,
            eq(
              paymentRiskAssessments.paymentTransactionId,
              paymentTransactions.id,
            ),
          )
          .where(eligiblePayment)
          .for("update", { of: [paymentTransactions, paymentRiskAssessments] });
        if (!eligible) {
          return ineligible;
        }

        const [existing] = await tx
          .select({
            appeal: RefundAppealRepository.summary,
            verificationId: paymentRiskAppeals.verificationId,
          })
          .from(paymentRiskAppeals)
          .where(
            and(
              eq(paymentRiskAppeals.paymentTransactionId, eligible.id),
              eq(paymentRiskAppeals.userId, user.id),
            ),
          );
        if (
          existing &&
          (existing.verificationId ||
            existing.appeal.status !== RefundAppealStatus.PENDING)
        ) {
          return success({ appeal: existing.appeal, created: false });
        }
        if (!selfieCheck.ok) {
          return fail({
            message: identityT(selfieCheck.key),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (!card) {
          return fail({
            message: t("errors.cardUnavailable"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const now = new Date();
        const [usedCode] = await tx
          .delete(apiUnlockCodes)
          .where(
            and(
              eq(apiUnlockCodes.userId, user.id),
              eq(apiUnlockCodes.code, selfieCheck.code),
              gt(apiUnlockCodes.expiresAt, now),
            ),
          )
          .returning({ userId: apiUnlockCodes.userId });
        if (!usedCode) {
          return fail({
            message: identityT("submit.errors.codeExpired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const verificationId = crypto.randomUUID();
        await tx.insert(apiUnlockVerifications).values({
          id: verificationId,
          userId: user.id,
          kind: ApiVerificationKind.REFUND_APPEAL,
          documentType: data.documentType,
          hasSelfie: true,
          documentSha256: createHash("sha256").update(document).digest("hex"),
          selfieCode: selfieCheck.code,
          reviewer: ApiVerificationReviewer.PERSON,
          consentVersion: "refund-appeal-2026-12-20",
          biometricConsentedAt: now,
        });
        await tx.insert(apiUnlockReviewFiles).values([
          {
            verificationId,
            role: "document",
            mime: documentKind.mime,
            contents: document,
          },
          {
            verificationId,
            role: "selfie",
            mime: selfieCheck.selfie.mime,
            contents: selfieCheck.selfie.bytes,
          },
        ]);
        // Keep only the comparison result. Every submitted proof goes to review
        // so this endpoint cannot be used to guess the payment's card details.
        const evidence = {
          verificationId,
          cardDetailsMatch:
            card.last4 === data.cardLast4 &&
            card.issuerCountry === data.issuerCountry,
          createdAt: now,
        };
        if (existing) {
          await tx
            .update(paymentRiskAppeals)
            .set(evidence)
            .where(eq(paymentRiskAppeals.id, existing.appeal.id));
          return success({
            appeal: { ...existing.appeal, createdAt: now },
            created: true,
          });
        }
        const id = crypto.randomUUID();
        await tx.insert(paymentRiskAppeals).values({
          ...evidence,
          id,
          userId: user.id,
          paymentTransactionId: eligible.id,
        });
        return success({
          appeal: {
            id,
            status: RefundAppealStatus.PENDING,
            createdAt: now,
            decidedAt: null,
          },
          created: true,
        });
      });
      if (!result.success) {
        return result;
      }
      if (result.data.created) {
        await sendRefundAppealReviewNotice(result.data.appeal.id, logger);
      }
      return success({ appeal: result.data.appeal });
    } catch (error) {
      logger.error(
        "Protective refund appeal submission failed",
        databaseFailureDiagnostics(
          error instanceof Error ? error : parseError(error),
        ),
      );
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

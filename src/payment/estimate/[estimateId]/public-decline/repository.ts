/**
 * Public Quote Decline Repository
 * The customer declines on the emailed link and gives a reason. A second
 * decline returns the stored decline; an accepted, expired or unsent quote is
 * refused.
 */

import "server-only";

import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { type PortalDecline, readPortalState } from "../../shared/portal-state";
import { verifyEstimateViewToken } from "../../shared/token";
import { isEstimateExpired } from "../public-view/repository";
import type { EstimatePublicDeclineResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class EstimatePublicDeclineRepository {
  static async declineEstimate(
    estimateId: string,
    token: string,
    input: { reason: string },
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimatePublicDeclineResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (!verifyEstimateViewToken(estimateId, token)) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      const state = await EstimatePublicDeclineRepository.readState(
        estimateId,
        locale,
      );
      if (state) {
        return state;
      }

      const now = new Date();
      const decline: PortalDecline = {
        reason: input.reason.trim(),
        declinedAt: now.toISOString(),
      };
      const [updated] = await db
        .update(paymentEstimates)
        .set({
          status: EstimateStatus.DECLINED,
          declinedAt: now,
          updatedAt: now,
          metadata: sql`coalesce(${paymentEstimates.metadata}, '{}'::jsonb) || jsonb_build_object('portalDecline', ${JSON.stringify(decline)}::jsonb)`,
        })
        .where(
          and(
            eq(paymentEstimates.id, estimateId),
            eq(paymentEstimates.status, EstimateStatus.SENT),
            or(
              isNull(paymentEstimates.validUntil),
              gt(paymentEstimates.validUntil, now),
            ),
          ),
        )
        .returning({ id: paymentEstimates.id });

      const settled = await EstimatePublicDeclineRepository.readState(
        estimateId,
        locale,
      );
      if (!updated && !settled) {
        return fail({
          message: t("post.errors.conflict.title"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (updated) {
        logger.debug("Quote declined by customer", { estimateId });
      }
      return (
        settled ??
        fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        })
      );
    } catch (error) {
      logger.error("Failed to decline public quote", {
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Final answer once the quote left SENT, or null while it is still open. */
  private static async readState(
    estimateId: string,
    locale: CountryLanguage,
  ): Promise<ResponseType<EstimatePublicDeclineResponseOutput> | null> {
    const { t } = scopedTranslation.scopedT(locale);
    const [estimate] = await db
      .select()
      .from(paymentEstimates)
      .where(eq(paymentEstimates.id, estimateId))
      .limit(1);
    if (!estimate || estimate.status === EstimateStatus.DRAFT) {
      return fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (estimate.status === EstimateStatus.DECLINED) {
      return success({
        status: estimate.status,
        declineReason:
          readPortalState(estimate.metadata).decline?.reason ?? null,
        declinedAt: estimate.declinedAt ?? null,
      });
    }
    if (
      estimate.status === EstimateStatus.ACCEPTED ||
      estimate.status === EstimateStatus.CONVERTED
    ) {
      return fail({
        message: t("post.errors.accepted"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (isEstimateExpired(estimate)) {
      return fail({
        message: t("post.errors.expired"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    return null;
  }
}

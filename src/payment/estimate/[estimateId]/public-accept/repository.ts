/**
 * Public Quote Accept Repository
 * The customer accepts on the emailed link. Token first, then the state rules
 * (already accepted = idempotent answer; declined, expired or never sent =
 * refused), then the shared staff acceptance creates the sales order.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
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

import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";

import { paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { readPortalState } from "../../shared/portal-state";
import { verifyEstimateViewToken } from "../../shared/token";
import { EstimateAcceptRepository } from "../accept/repository";
import { isEstimateExpired } from "../public-view/repository";
import type { EstimatePublicAcceptResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class EstimatePublicAcceptRepository {
  static async acceptEstimate(
    estimateId: string,
    token: string,
    input: { name: string },
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimatePublicAcceptResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (!verifyEstimateViewToken(estimateId, token)) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      const state = await EstimatePublicAcceptRepository.readState(
        estimateId,
        locale,
      );
      if (state) {
        return state;
      }

      const result = await EstimateAcceptRepository.acceptFromCustomerLink(
        estimateId,
        { name: input.name.trim(), acceptedAt: new Date().toISOString() },
        logger,
        locale,
      );
      if (!result.success) {
        // Lost a race (accepted, declined or expired meanwhile): answer with
        // the state that won; anything else is a server-side problem.
        const settled = await EstimatePublicAcceptRepository.readState(
          estimateId,
          locale,
        );
        if (settled) {
          return settled;
        }
        logger.error("Customer quote acceptance failed", {
          estimateId,
          error: result.message,
        });
        return fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const accepted = await EstimatePublicAcceptRepository.readState(
        estimateId,
        locale,
      );
      return (
        accepted ??
        fail({
          message: t("post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        })
      );
    } catch (error) {
      logger.error("Failed to accept public quote", {
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Final answer for a quote that can no longer be accepted, or null when it
   * is still open (SENT and inside its validity).
   */
  private static async readState(
    estimateId: string,
    locale: CountryLanguage,
  ): Promise<ResponseType<EstimatePublicAcceptResponseOutput> | null> {
    const { t } = scopedTranslation.scopedT(locale);
    const [estimate] = await db
      .select()
      .from(paymentEstimates)
      .where(eq(paymentEstimates.id, estimateId))
      .limit(1);
    if (!estimate) {
      return fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (
      estimate.status === EstimateStatus.ACCEPTED ||
      estimate.status === EstimateStatus.CONVERTED
    ) {
      const [order] = await db
        .select({ orderNumber: salesOrders.orderNumber })
        .from(salesOrders)
        .where(
          and(
            eq(salesOrders.estimateId, estimate.id),
            ne(salesOrders.status, SalesOrderStatus.CANCELLED),
          ),
        )
        .limit(1);
      return success({
        status: estimate.status,
        acceptedName:
          readPortalState(estimate.metadata).acceptance?.name ?? null,
        acceptedAt: estimate.acceptedAt ?? null,
        orderNumber: order?.orderNumber ?? null,
      });
    }
    if (estimate.status === EstimateStatus.DECLINED) {
      return fail({
        message: t("post.errors.declined"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (estimate.status === EstimateStatus.DRAFT) {
      return fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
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

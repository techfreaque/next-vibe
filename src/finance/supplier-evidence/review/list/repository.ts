import "server-only";

import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { supplierDocumentReviewItems } from "../db";
import { ReviewStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { toReviewItemDto } from "../shared";
import type {
  ReviewListRequestOutput,
  ReviewListResponseOutput,
} from "./definition";

export class SupplierDocumentReviewListRepository {
  static async list(
    userId: string,
    data: ReviewListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<ReviewListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const manageAuth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );

      const searchPattern = data.search
        ? `%${data.search.replace(/[\\%_]/gu, "\\$&")}%`
        : undefined;

      const rows = await db
        .select()
        .from(supplierDocumentReviewItems)
        .where(
          and(
            eq(supplierDocumentReviewItems.companyId, data.companyId),
            data.status
              ? eq(supplierDocumentReviewItems.status, data.status)
              : undefined,
            data.sourceChannel
              ? eq(
                  supplierDocumentReviewItems.sourceChannel,
                  data.sourceChannel,
                )
              : undefined,
            searchPattern
              ? or(
                  ilike(
                    supplierDocumentReviewItems.supplierName,
                    searchPattern,
                  ),
                  ilike(
                    supplierDocumentReviewItems.documentNumber,
                    searchPattern,
                  ),
                  ilike(
                    supplierDocumentReviewItems.supplierVatNumber,
                    searchPattern,
                  ),
                  ilike(
                    supplierDocumentReviewItems.sourceFilename,
                    searchPattern,
                  ),
                )
              : undefined,
          ),
        )
        .orderBy(
          desc(supplierDocumentReviewItems.createdAt),
          desc(supplierDocumentReviewItems.id),
        )
        .limit(data.limit);

      const countRows = await db
        .select({
          status: supplierDocumentReviewItems.status,
          count: sql<number>`count(*)::int`,
        })
        .from(supplierDocumentReviewItems)
        .where(eq(supplierDocumentReviewItems.companyId, data.companyId))
        .groupBy(supplierDocumentReviewItems.status);

      let pendingReview = 0;
      let needsClarification = 0;
      let approvedToDraft = 0;
      let rejected = 0;
      for (const entry of countRows) {
        if (entry.status === ReviewStatus.PENDING_REVIEW) {
          pendingReview = entry.count;
        } else if (entry.status === ReviewStatus.NEEDS_CLARIFICATION) {
          needsClarification = entry.count;
        } else if (entry.status === ReviewStatus.APPROVED_TO_DRAFT) {
          approvedToDraft = entry.count;
        } else if (entry.status === ReviewStatus.REJECTED) {
          rejected = entry.count;
        }
      }

      return success({
        items: rows.map(toReviewItemDto),
        counts: {
          pendingReview,
          needsClarification,
          approvedToDraft,
          rejected,
          total:
            pendingReview + needsClarification + approvedToDraft + rejected,
        },
        canManage: manageAuth.success,
      });
    } catch (error) {
      logger.error(
        "Failed to list supplier document review items",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

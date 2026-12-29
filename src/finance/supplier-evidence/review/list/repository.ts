import "server-only";

import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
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
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";

import { supplierDocumentReviewItems } from "../db";
import { ReviewStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { reasonTexts } from "../shared/reasons";
import { toReviewItemDto } from "../shared/review-item";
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
        ? documentSearchPattern(data.search)
        : undefined;
      const companyScope = eq(
        supplierDocumentReviewItems.companyId,
        data.companyId,
      );
      const filters = and(
        data.status
          ? eq(supplierDocumentReviewItems.status, data.status)
          : undefined,
        data.sourceChannel
          ? eq(supplierDocumentReviewItems.sourceChannel, data.sourceChannel)
          : undefined,
        searchPattern
          ? or(
              ilike(supplierDocumentReviewItems.supplierName, searchPattern),
              ilike(supplierDocumentReviewItems.documentNumber, searchPattern),
              ilike(
                supplierDocumentReviewItems.supplierVatNumber,
                searchPattern,
              ),
              ilike(supplierDocumentReviewItems.sourceFilename, searchPattern),
              documentAmountMatch(
                supplierDocumentReviewItems.totalAmount,
                data.search,
                locale,
              ),
            )
          : undefined,
      );
      const countRows = await db
        .select({
          status: supplierDocumentReviewItems.status,
          count: count(),
          matches: filters
            ? sql<number>`(count(*) filter (where ${filters}))::int`
            : count(),
        })
        .from(supplierDocumentReviewItems)
        .where(companyScope)
        .groupBy(supplierDocumentReviewItems.status);
      const totalCount = countRows.reduce(
        (total, row) => total + row.matches,
        0,
      );
      const pagination = documentPage(totalCount, data.page ?? 1, data.limit);
      const rows = await db
        .select()
        .from(supplierDocumentReviewItems)
        .where(and(companyScope, filters))
        .orderBy(
          desc(supplierDocumentReviewItems.createdAt),
          desc(supplierDocumentReviewItems.id),
        )
        .limit(pagination.pageSizeApplied)
        .offset((pagination.currentPage - 1) * pagination.pageSizeApplied);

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
        items: rows.map((row) => {
          const item = toReviewItemDto(row);
          return {
            id: item.id,
            companyId: item.companyId,
            supplierName: item.supplierName,
            documentNumber: item.documentNumber,
            issueDate: item.issueDate,
            problems:
              reasonTexts(item.uncertaintyReasons, t).join(" · ") || null,
            documentType: item.documentType,
            sourceChannel: item.sourceChannel,
            totalAmount: item.totalAmount,
            currency: item.currency,
            status: item.status,
            sourceFilename: item.sourceFilename,
            sourceSha256: item.sourceSha256,
            matchedVendorId: item.matchedVendorId,
            duplicateCandidateBillIds: item.duplicateCandidateBillIds,
            overallConfidence: item.overallConfidence,
            uncertaintyReasons: item.uncertaintyReasons,
            createdBillId: item.createdBillId,
            revision: item.revision,
            canCheck:
              manageAuth.success &&
              (item.status === ReviewStatus.PENDING_REVIEW ||
                item.status === ReviewStatus.NEEDS_CLARIFICATION),
          };
        }),
        pagination: { ...pagination, totalCount },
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

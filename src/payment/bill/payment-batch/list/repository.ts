/**
 * Payment Batch List Repository
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";
import {
  canManageDocumentsInCompanySelection,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import { documentPage, documentSearchPattern } from "@/finance/document-list";

import { todayIso } from "../../payment-plan/shared/load-plan";
import { loadPayingRuns } from "../check-payments";
import { paymentBatches, paymentBatchItems } from "../db";
import type { PaymentRunStage } from "../enum";
import { scopedTranslation } from "../i18n";
import { isPaidRun } from "../model";
import { isPayDayOver } from "../problems";
import type {
  PaymentBatchListRequestOutput,
  PaymentBatchListResponseOutput,
} from "./definition";

export class PaymentBatchListRepository {
  static async listBatches(
    userId: string,
    data: PaymentBatchListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      if (data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          null,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      const companies = await getDocumentCompanies(userId, data.companyId);
      const companyNames = new Map(
        companies.map((company) => [company.id, company.name]),
      );

      if (companyNames.size === 0) {
        if (data.companyId) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        return success({
          totalCount: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          selectedCompanyName: null,
          canPrepare: false,
          batches: [],
        });
      }

      const selectedCompanyId =
        data.companyId ??
        (companies.length === 1 ? companies[0]?.id : undefined);
      const selectedCompanyName = selectedCompanyId
        ? (companyNames.get(selectedCompanyId) ?? null)
        : null;
      const canPrepare = await canManageDocumentsInCompanySelection(
        userId,
        selectedCompanyId,
      );

      const runIds = data.billIds && [
        ...new Set(
          [
            ...(await loadPayingRuns([...companyNames.keys()], data.billIds)),
          ].map(([, { batchId }]) => batchId),
        ),
      ];
      const stage = sql<PaymentRunStage>`case when ${isPaidRun(db, [...companyNames.keys()])} then 'PAID' else ${paymentBatches.status} end`;
      const search = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        inArray(paymentBatches.companyId, [...companyNames.keys()]),
        runIds ? inArray(paymentBatches.id, runIds) : undefined,
        data.status ? eq(stage, data.status) : undefined,
        data.currency ? eq(paymentBatches.currency, data.currency) : undefined,
        search
          ? or(
              ilike(paymentBatches.batchNumber, search),
              exists(
                db
                  .select({ id: paymentBatchItems.id })
                  .from(paymentBatchItems)
                  .where(
                    and(
                      eq(paymentBatchItems.batchId, paymentBatches.id),
                      or(
                        ilike(paymentBatchItems.supplierName, search),
                        ilike(paymentBatchItems.billNumber, search),
                      ),
                    ),
                  ),
              ),
            )
          : undefined,
      );

      const [totalRow] = await db
        .select({ total: count() })
        .from(paymentBatches)
        .where(where);
      const total = totalRow?.total ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const offset = (pagination.currentPage - 1) * data.pageSize;

      const rows = await db
        .select({
          id: paymentBatches.id,
          companyId: paymentBatches.companyId,
          batchNumber: paymentBatches.batchNumber,
          status: stage,
          currency: paymentBatches.currency,
          debtorName: paymentBatches.debtorName,
          debtorIban: paymentBatches.debtorIban,
          suppliers: sql<string>`coalesce((${db
            .select({
              names: sql`string_agg(DISTINCT ${paymentBatchItems.supplierName}, ', ')`,
            })
            .from(paymentBatchItems)
            .where(eq(paymentBatchItems.batchId, paymentBatches.id))}), '')`,
          requestedExecutionDate: paymentBatches.requestedExecutionDate,
          itemCount: paymentBatches.itemCount,
          controlSum: paymentBatches.controlSum,
          preparedByUserId: paymentBatches.preparedByUserId,
          approvedByUserId: paymentBatches.approvedByUserId,
          approvedAt: paymentBatches.approvedAt,
          exportedAt: paymentBatches.exportedAt,
          revision: paymentBatches.revision,
          createdAt: paymentBatches.createdAt,
        })
        .from(paymentBatches)
        .where(where)
        .orderBy(desc(paymentBatches.createdAt), desc(paymentBatches.id))
        .limit(data.pageSize)
        .offset(offset);

      return success({
        totalCount: total,
        ...pagination,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyName,
        canPrepare,
        batches: rows.map((row) => ({
          ...row,
          isPayDayOver: isPayDayOver(row, todayIso()),
          companyName: companyNames.get(row.companyId) ?? null,
        })),
      });
    } catch (error) {
      logger.error("Failed to list payment batches", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

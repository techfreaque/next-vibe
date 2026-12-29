import "server-only";

import { and, count, desc, eq, ilike, inArray, or } from "drizzle-orm";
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

import { mutualOffsets } from "../db";
import { scopedTranslation } from "../i18n";
import { loadLiveBills, loadLiveInvoices } from "../shared/ledger";
import {
  formatCentsDecimal,
  matchEligibleCounterparties,
} from "../shared/model";
import type {
  MutualOffsetListRequestOutput,
  MutualOffsetListResponseOutput,
} from "./definition";

export class MutualOffsetListRepository {
  static async listOffsets(
    userId: string,
    data: MutualOffsetListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<MutualOffsetListResponseOutput>> {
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
          canManage: false,
          eligibleCounterparties: [],
          offsets: [],
        });
      }

      const selectedCompanyId =
        data.companyId ??
        (companies.length === 1 ? companies[0]?.id : undefined);
      const selectedCompanyName = selectedCompanyId
        ? (companyNames.get(selectedCompanyId) ?? null)
        : null;
      const canManage = await canManageDocumentsInCompanySelection(
        userId,
        selectedCompanyId,
      );

      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        inArray(mutualOffsets.companyId, [...companyNames.keys()]),
        data.status ? eq(mutualOffsets.status, data.status) : undefined,
        data.currency ? eq(mutualOffsets.currency, data.currency) : undefined,
        pattern
          ? or(
              ilike(mutualOffsets.offsetNumber, pattern),
              ilike(mutualOffsets.counterpartyName, pattern),
              ilike(mutualOffsets.counterpartyTaxId, pattern),
            )
          : undefined,
      );

      const [totalRow] = await db
        .select({ total: count() })
        .from(mutualOffsets)
        .where(where);
      const total = totalRow?.total ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const offset = (pagination.currentPage - 1) * data.pageSize;

      const [rows, eligibleCounterparties] = await Promise.all([
        db
          .select()
          .from(mutualOffsets)
          .where(where)
          .orderBy(desc(mutualOffsets.createdAt), desc(mutualOffsets.id))
          .limit(data.pageSize)
          .offset(offset),
        selectedCompanyId
          ? Promise.all([
              loadLiveInvoices(db, selectedCompanyId, {
                currency: data.currency,
                onlyOpen: true,
              }),
              loadLiveBills(db, selectedCompanyId, {
                currency: data.currency,
                onlyApprovedOpen: true,
              }),
            ]).then(([invoices, bills]) =>
              matchEligibleCounterparties(invoices, bills),
            )
          : Promise.resolve([]),
      ]);

      return success({
        totalCount: total,
        ...pagination,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyName,
        canManage,
        eligibleCounterparties,
        offsets: rows.map((row) => ({
          id: row.id,
          offsetNumber: row.offsetNumber,
          counterpartyName: row.counterpartyName,
          counterpartyTaxId: row.counterpartyTaxId,
          offsetDate: row.offsetDate,
          total: formatCentsDecimal(row.totalOffsetCents),
          currency: row.currency,
          status: row.status,
        })),
      });
    } catch (error) {
      logger.error("Failed to list mutual AR/AP offsets", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

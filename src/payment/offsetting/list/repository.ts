/**
 * Mutual AR/AP Offsetting List Repository
 *
 * Returns paginated mutual offsets (with allocations and deterministic draft
 * netting notice) AND live eligible bilateral counterparties (counterparties
 * with both open AR invoices and open approved AP bills in the same currency).
 */

import "server-only";

import { and, count, desc, eq, inArray } from "drizzle-orm";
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
import { documentPage } from "@/finance/document-list";

import { mutualOffsets } from "../db";
import { scopedTranslation } from "../i18n";
import {
  buildDraftNettingNotice,
  formatCentsDecimal,
  matchEligibleCounterparties,
} from "../model";
import {
  loadAllocationsByOffsetIds,
  loadLiveBills,
  loadLiveInvoices,
} from "../shared";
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

      const where = and(
        inArray(mutualOffsets.companyId, [...companyNames.keys()]),
        data.status ? eq(mutualOffsets.status, data.status) : undefined,
        data.currency ? eq(mutualOffsets.currency, data.currency) : undefined,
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

      const allocationsMap = await loadAllocationsByOffsetIds(
        db,
        rows.map((row) => row.id),
      );

      return success({
        totalCount: total,
        ...pagination,
        selectedCompanyId: selectedCompanyId ?? null,
        selectedCompanyName,
        canManage,
        eligibleCounterparties,
        offsets: rows.map((row) => {
          const allocs = allocationsMap.get(row.id) ?? [];
          const companyName = companyNames.get(row.companyId) ?? null;
          const notice = buildDraftNettingNotice({
            offsetNumber: row.offsetNumber,
            status: row.status,
            offsetDate: row.offsetDate,
            companyName: companyName ?? row.companyId,
            counterpartyName: row.counterpartyName,
            counterpartyTaxId: row.counterpartyTaxId,
            currency: row.currency,
            totalOffsetCents: row.totalOffsetCents,
            writtenNoticeReference: row.writtenNoticeReference,
            allocations: allocs.map((alloc) => ({
              side: alloc.side,
              documentNumber: alloc.documentNumber,
              openBeforeCents: alloc.openBeforeCents,
              allocatedCents: alloc.allocatedCents,
            })),
          });
          return {
            id: row.id,
            companyId: row.companyId,
            companyName,
            offsetNumber: row.offsetNumber,
            counterpartyName: row.counterpartyName,
            counterpartyTaxId: row.counterpartyTaxId,
            currency: row.currency,
            offsetDate: row.offsetDate,
            totalOffsetCents: row.totalOffsetCents,
            totalOffsetFormatted: formatCentsDecimal(row.totalOffsetCents),
            status: row.status,
            arAccountId: row.arAccountId,
            apAccountId: row.apAccountId,
            writtenNoticeReference: row.writtenNoticeReference,
            notes: row.notes,
            journalEntryId: row.journalEntryId,
            reversalJournalEntryId: row.reversalJournalEntryId,
            postedAt: row.postedAt,
            reversedAt: row.reversedAt,
            createdAt: row.createdAt,
            noticeDisclaimer: notice.disclaimer,
            noticeMarkdown: notice.markdownText,
            allocations: allocs.map((alloc) => ({
              id: alloc.id,
              side: alloc.side,
              invoiceId: alloc.invoiceId,
              billId: alloc.billId,
              documentNumber: alloc.documentNumber,
              allocatedCents: alloc.allocatedCents,
              allocatedFormatted: formatCentsDecimal(alloc.allocatedCents),
              openBeforeCents: alloc.openBeforeCents,
              openBeforeFormatted: formatCentsDecimal(alloc.openBeforeCents),
              settlementJournalEntryId: alloc.settlementJournalEntryId,
            })),
          };
        }),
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

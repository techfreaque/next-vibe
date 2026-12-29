import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  canManageDocumentsInCompanySelection,
  getDocumentCompanies,
} from "@/finance/document-company-scope";

import { mutualOffsets } from "../db";
import { scopedTranslation } from "../i18n";
import { loadAllocationsByOffsetIds } from "../shared/ledger";
import { buildDraftNettingNotice, formatCentsDecimal } from "../shared/model";
import type { MutualOffsetRecord } from "./definition";

export class MutualOffsetRecordRepository {
  /** One offset with its documents and the letter to the other business. */
  static async get(
    offsetId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MutualOffsetRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [offset] = await db
        .select()
        .from(mutualOffsets)
        .where(eq(mutualOffsets.id, offsetId))
        .limit(1);
      if (!offset) {
        return missing;
      }
      // A stranger learns nothing about which offsets exist.
      const [company] = await getDocumentCompanies(userId, offset.companyId);
      if (!company) {
        return missing;
      }
      const [canManage, allocationsByOffset] = await Promise.all([
        canManageDocumentsInCompanySelection(userId, offset.companyId),
        loadAllocationsByOffsetIds(db, [offset.id]),
      ]);
      const allocations = allocationsByOffset.get(offset.id) ?? [];
      const notice = buildDraftNettingNotice(
        { ...offset, companyName: company.name, allocations },
        t,
        locale,
      );
      return success({
        companyId: offset.companyId,
        offsetNumber: offset.offsetNumber,
        counterpartyName: offset.counterpartyName,
        counterpartyTaxId: offset.counterpartyTaxId,
        offsetDate: offset.offsetDate,
        total: formatCentsDecimal(offset.totalOffsetCents),
        currency: offset.currency,
        status: offset.status,
        writtenNoticeReference: offset.writtenNoticeReference,
        notes: offset.notes,
        postedAt: offset.postedAt,
        reversedAt: offset.reversedAt,
        createdAt: offset.createdAt,
        canManage,
        noticeDisclaimer: notice.disclaimer,
        noticeMarkdown: notice.markdownText,
        allocations: allocations.map((allocation) => ({
          id: allocation.id,
          side: allocation.side,
          invoiceId: allocation.invoiceId,
          billId: allocation.billId,
          documentNumber: allocation.documentNumber,
          openBefore: formatCentsDecimal(allocation.openBeforeCents),
          amount: formatCentsDecimal(allocation.allocatedCents),
          journalEntryId: allocation.settlementJournalEntryId,
        })),
      });
    } catch (error) {
      logger.error("Failed to load the mutual offset", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

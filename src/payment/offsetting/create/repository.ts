/**
 * Mutual AR/AP Offsetting Create Repository
 *
 * Creates a balanced DRAFT mutual offset (`OFF-YYYY-NNNN`) after verifying:
 * - Company membership (ACCOUNTANT or higher)
 * - Same-company ownership of all referenced AR invoices and AP bills
 * - Exact single-currency match across offset and all allocations
 * - Strict bilateral balance (sum AR === sum AP === totalOffsetCents > 0)
 * - Live open balances (allocatedCents <= liveOpenCents)
 * - Valid active postable AR & AP control accounts
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { mutualOffsetAllocations, mutualOffsets } from "../db";
import { scopedTranslation } from "../i18n";
import {
  loadAllocationsByOffsetIds,
  loadLiveBills,
  loadLiveInvoices,
  nextMutualOffsetNumber,
  resolveOffsetControlAccounts,
  translateOffsetValidationError,
} from "../shared/ledger";
import {
  buildDraftNettingNotice,
  formatCentsDecimal,
  normalizeCounterpartyName,
  normalizeCounterpartyTaxId,
  parseIsoCalendarDate,
  validateOffsetAllocations,
} from "../shared/model";
import type {
  MutualOffsetCreateRequestOutput,
  MutualOffsetCreateResponseOutput,
} from "./definition";

export class MutualOffsetCreateRepository {
  static async createOffset(
    userId: string,
    data: MutualOffsetCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<MutualOffsetCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const parsedDate = parseIsoCalendarDate(data.offsetDate);
      if (!parsedDate) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const currency = data.currency.trim().toUpperCase();
      if (!/^[A-Z]{3}$/u.test(currency)) {
        return fail({
          message: t("errors.invalidCurrency"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const counterpartyName = normalizeCounterpartyName(data.counterpartyName);
      if (!counterpartyName) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const counterpartyTaxId = normalizeCounterpartyTaxId(
        data.counterpartyTaxId,
      );

      return await db.transaction(async (tx) => {
        const lockedCompany = await lockLedgerCompany(tx, data.companyId);
        const [companyMeta] = await tx
          .select({
            id: companies.id,
            name: companies.name,
            isActive: companies.isActive,
          })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .limit(1);

        if (!lockedCompany || !companyMeta || !companyMeta.isActive) {
          return fail({
            message: t("errors.forbidden.description"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        // Idempotent replay check on create
        if (data.idempotencyKey) {
          const [existing] = await tx
            .select()
            .from(mutualOffsets)
            .where(
              and(
                eq(mutualOffsets.companyId, data.companyId),
                eq(mutualOffsets.idempotencyKey, data.idempotencyKey),
              ),
            )
            .limit(1);

          if (existing) {
            const allocsMap = await loadAllocationsByOffsetIds(tx, [
              existing.id,
            ]);
            const allocs = allocsMap.get(existing.id) ?? [];
            const notice = buildDraftNettingNotice(
              {
                offsetNumber: existing.offsetNumber,
                offsetDate: existing.offsetDate,
                companyName: companyMeta.name,
                counterpartyName: existing.counterpartyName,
                counterpartyTaxId: existing.counterpartyTaxId,
                currency: existing.currency,
                totalOffsetCents: existing.totalOffsetCents,
                writtenNoticeReference: existing.writtenNoticeReference,
                allocations: allocs.map((alloc) => ({
                  side: alloc.side,
                  documentNumber: alloc.documentNumber,
                  openBeforeCents: alloc.openBeforeCents,
                  allocatedCents: alloc.allocatedCents,
                })),
              },
              t,
              locale,
            );
            return success({
              id: existing.id,
              offsetNumber: existing.offsetNumber,
              status: existing.status,
              counterpartyNameResponse: existing.counterpartyName,
              counterpartyTaxIdResponse: existing.counterpartyTaxId,
              currencyResponse: existing.currency,
              offsetDateResponse: existing.offsetDate,
              totalOffsetCents: existing.totalOffsetCents,
              totalOffsetFormatted: formatCentsDecimal(
                existing.totalOffsetCents,
              ),
              arAccountIdResponse: existing.arAccountId,
              apAccountIdResponse: existing.apAccountId,
              idempotentReplay: true,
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
              })),
            });
          }
        }

        const invoiceIds = [
          ...new Set(data.receivableAllocations.map((item) => item.invoiceId)),
        ];
        const billIds = [
          ...new Set(data.payableAllocations.map((item) => item.billId)),
        ];

        const [liveInvoices, liveBills] = await Promise.all([
          loadLiveInvoices(tx, data.companyId, { invoiceIds }),
          loadLiveBills(tx, data.companyId, { billIds }),
        ]);

        const invoiceMap = new Map(liveInvoices.map((inv) => [inv.id, inv]));
        const billMap = new Map(liveBills.map((bill) => [bill.id, bill]));

        const receivableCandidates = [];
        for (const item of data.receivableAllocations) {
          const invoice = invoiceMap.get(item.invoiceId);
          if (!invoice) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          if (invoice.status !== InvoiceStatus.OPEN || invoice.openCents <= 0) {
            return fail({
              message: t("errors.documentUnavailable"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          receivableCandidates.push({
            documentId: invoice.id,
            documentNumber: invoice.documentNumber,
            currency: invoice.currency,
            allocatedCents: item.allocatedCents,
            liveOpenCents: invoice.openCents,
          });
        }

        const payableCandidates = [];
        for (const item of data.payableAllocations) {
          const bill = billMap.get(item.billId);
          if (!bill) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          if (
            bill.status !== BillStatus.APPROVED ||
            bill.paidAt !== null ||
            bill.openCents <= 0
          ) {
            return fail({
              message: t("errors.documentUnavailable"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          payableCandidates.push({
            documentId: bill.id,
            documentNumber: bill.documentNumber,
            currency: bill.currency,
            allocatedCents: item.allocatedCents,
            liveOpenCents: bill.openCents,
          });
        }

        const validation = validateOffsetAllocations({
          currency,
          receivables: receivableCandidates,
          payables: payableCandidates,
        });
        if (!validation.ok) {
          return fail({
            message: translateOffsetValidationError(
              t,
              validation.code,
              validation.documentNumber,
            ),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const invoiceJournalIds = liveInvoices
          .map((inv) => inv.journalEntryId)
          .filter((id): id is string => Boolean(id));
        const billJournalIds = liveBills
          .map((bill) => bill.journalEntryId)
          .filter((id): id is string => Boolean(id));

        const accountsResult = await resolveOffsetControlAccounts(
          tx,
          data.companyId,
          {
            requestedArAccountId: data.arAccountId,
            requestedApAccountId: data.apAccountId,
            invoiceJournalIds,
            billJournalIds,
          },
        );
        if (!accountsResult.ok) {
          return fail({
            message:
              accountsResult.code === "INVALID"
                ? t("errors.controlAccountInvalid")
                : t("errors.controlAccountMissing"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const offsetNumber = await nextMutualOffsetNumber(
          tx,
          data.companyId,
          parsedDate,
        );

        const [createdOffset] = await tx
          .insert(mutualOffsets)
          .values({
            companyId: data.companyId,
            offsetNumber,
            counterpartyName,
            counterpartyTaxId,
            currency: validation.currency,
            offsetDate: data.offsetDate,
            totalOffsetCents: validation.totalOffsetCents,
            status: "DRAFT",
            arAccountId: accountsResult.arAccountId,
            apAccountId: accountsResult.apAccountId,
            writtenNoticeReference: data.writtenNoticeReference || null,
            notes: data.notes || null,
            createdByUserId: userId,
            idempotencyKey: data.idempotencyKey ?? null,
          })
          .returning();

        if (!createdOffset) {
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        const allocationRowsToInsert = [
          ...receivableCandidates.map((item) => ({
            offsetId: createdOffset.id,
            companyId: data.companyId,
            side: "RECEIVABLE" as const,
            invoiceId: item.documentId,
            billId: null,
            documentNumber: item.documentNumber,
            allocatedCents: item.allocatedCents,
            openBeforeCents: item.liveOpenCents,
          })),
          ...payableCandidates.map((item) => ({
            offsetId: createdOffset.id,
            companyId: data.companyId,
            side: "PAYABLE" as const,
            invoiceId: null,
            billId: item.documentId,
            documentNumber: item.documentNumber,
            allocatedCents: item.allocatedCents,
            openBeforeCents: item.liveOpenCents,
          })),
        ];

        const insertedAllocations = await tx
          .insert(mutualOffsetAllocations)
          .values(allocationRowsToInsert)
          .returning();

        const notice = buildDraftNettingNotice(
          {
            offsetNumber: createdOffset.offsetNumber,
            offsetDate: createdOffset.offsetDate,
            companyName: companyMeta.name,
            counterpartyName: createdOffset.counterpartyName,
            counterpartyTaxId: createdOffset.counterpartyTaxId,
            currency: createdOffset.currency,
            totalOffsetCents: createdOffset.totalOffsetCents,
            writtenNoticeReference: createdOffset.writtenNoticeReference,
            allocations: insertedAllocations.map((alloc) => ({
              side: alloc.side,
              documentNumber: alloc.documentNumber,
              openBeforeCents: alloc.openBeforeCents,
              allocatedCents: alloc.allocatedCents,
            })),
          },
          t,
          locale,
        );

        logger.info("Mutual AR/AP offset draft created", {
          offsetId: createdOffset.id,
          offsetNumber: createdOffset.offsetNumber,
          companyId: data.companyId,
          totalOffsetCents: createdOffset.totalOffsetCents,
          currency: createdOffset.currency,
        });

        return success({
          id: createdOffset.id,
          offsetNumber: createdOffset.offsetNumber,
          status: createdOffset.status,
          counterpartyNameResponse: createdOffset.counterpartyName,
          counterpartyTaxIdResponse: createdOffset.counterpartyTaxId,
          currencyResponse: createdOffset.currency,
          offsetDateResponse: createdOffset.offsetDate,
          totalOffsetCents: createdOffset.totalOffsetCents,
          totalOffsetFormatted: formatCentsDecimal(
            createdOffset.totalOffsetCents,
          ),
          arAccountIdResponse: createdOffset.arAccountId,
          apAccountIdResponse: createdOffset.apAccountId,
          idempotentReplay: false,
          noticeDisclaimer: notice.disclaimer,
          noticeMarkdown: notice.markdownText,
          allocations: insertedAllocations.map((alloc) => ({
            id: alloc.id,
            side: alloc.side,
            invoiceId: alloc.invoiceId,
            billId: alloc.billId,
            documentNumber: alloc.documentNumber,
            allocatedCents: alloc.allocatedCents,
            allocatedFormatted: formatCentsDecimal(alloc.allocatedCents),
            openBeforeCents: alloc.openBeforeCents,
            openBeforeFormatted: formatCentsDecimal(alloc.openBeforeCents),
          })),
        });
      });
    } catch (error) {
      logger.error("Failed to create mutual AR/AP offset", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

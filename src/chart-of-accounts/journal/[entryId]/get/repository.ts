/**
 * Chart of Accounts — Journal Entry Get Repository
 * Retrieves a single journal entry with all its lines
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { accountNodes, journalEntries, journalEntryLines } from "../../../db";
import { JournalEntryStatus, JournalSourceType } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { templateAccountLabel } from "../../../templates/labels";
import {
  canCorrectEntry,
  findCorrected,
  findCorrection,
} from "../../correction/correction";
import { expenseFromLines } from "../../expense/expense-lines";
import { readableEntryText } from "../../shared/entry-text";
import { canWriteJournal } from "../../templates/access";
import type { CoaJournalEntryGetResponseOutput } from "./definition";

function supplierPostingKind(
  sourceType: string,
): "approval" | "settlement" | undefined {
  if (sourceType === JournalSourceType.AP_BILL || sourceType === "AP_BILL") {
    return "approval";
  }
  if (
    sourceType === JournalSourceType.AP_PAYMENT ||
    sourceType === "AP_PAYMENT"
  ) {
    return "settlement";
  }
  return undefined;
}

export class CoaJournalEntryGetRepository {
  static async getEntry(
    entryId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CoaJournalEntryGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [entry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, entryId))
        .limit(1);

      if (!entry) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Verify company membership
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        entry.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );

      if (!authResult.success) {
        return authResult;
      }

      const supplierPosting = supplierPostingKind(entry.sourceType);
      const sourceBillId = entry.sourceId;
      const [sourceBill] =
        supplierPosting &&
        sourceBillId &&
        !entry.reversalOfId &&
        (entry.status === JournalEntryStatus.POSTED ||
          entry.status === JournalEntryStatus.REVERSED) &&
        (await getDocumentAccess(userId, { companyId: entry.companyId }))
          ? await db
              .select({
                id: paymentBills.id,
                number: paymentBills.billNumber,
                supplierName: paymentBills.supplierName,
              })
              .from(paymentBills)
              .where(
                and(
                  eq(paymentBills.id, sourceBillId),
                  eq(paymentBills.companyId, entry.companyId),
                  supplierPosting === "approval"
                    ? eq(paymentBills.journalEntryId, entry.id)
                    : eq(paymentBills.status, BillStatus.PAID),
                ),
              )
              .limit(1)
          : [];

      const customerPosting =
        entry.sourceType === JournalSourceType.AR_INVOICE ||
        entry.sourceType === JournalSourceType.AR_PAYMENT ||
        entry.sourceType === JournalSourceType.AR_REFUND;
      const [customerInvoice] =
        customerPosting && entry.sourceId
          ? await db
              .select({
                id: paymentInvoices.id,
                number: paymentInvoices.invoiceNumber,
              })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.id, entry.sourceId),
                  eq(paymentInvoices.companyId, entry.companyId),
                ),
              )
              .limit(1)
          : [];

      const linkedIds = [entry.reversalOfId, entry.reversedById].filter(
        (id): id is string => Boolean(id) && id !== entry.id,
      );
      const linkedRows = linkedIds.length
        ? await db
            .select({
              id: journalEntries.id,
              entryNumber: journalEntries.entryNumber,
              reversalOfId: journalEntries.reversalOfId,
              reversedById: journalEntries.reversedById,
            })
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.companyId, entry.companyId),
                inArray(journalEntries.id, linkedIds),
              ),
            )
        : [];
      const linkedEntries: NonNullable<
        CoaJournalEntryGetResponseOutput["result"]["linkedEntries"]
      > = [];
      for (const linked of linkedRows) {
        if (
          linked.id === entry.reversalOfId &&
          linked.reversedById === entry.id
        ) {
          linkedEntries.push({
            id: linked.id,
            entryNumber: linked.entryNumber,
            relation: "original",
          });
        }
        if (
          linked.id === entry.reversedById &&
          linked.reversalOfId === entry.id
        ) {
          linkedEntries.push({
            id: linked.id,
            entryNumber: linked.entryNumber,
            relation: "reversal",
          });
        }
      }

      const [corrected, correction, correctable] = await db.transaction(
        async (tx) => [
          entry.reversalOfId ? undefined : await findCorrected(tx, entry),
          await findCorrection(tx, entry),
          await canCorrectEntry(tx, entry),
        ],
      );
      if (corrected) {
        linkedEntries.push({ ...corrected, relation: "corrected" });
      }
      if (correction) {
        linkedEntries.push({ ...correction, relation: "correction" });
      }

      const [company] = await db
        .select({ country: companies.country, currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, entry.companyId));
      const entryLines = await db
        .select({
          lineId: journalEntryLines.id,
          entryId: journalEntryLines.journalEntryId,
          accountId: journalEntryLines.accountId,
          accountCode: accountNodes.code,
          accountName: accountNodes.name,
          accountType: accountNodes.type,
          subtype: accountNodes.subtype,
          lineType: journalEntryLines.type,
          amount: journalEntryLines.amount,
          currency: journalEntryLines.currency,
          lineDescription: journalEntryLines.description,
        })
        .from(journalEntryLines)
        .leftJoin(
          accountNodes,
          and(
            eq(accountNodes.id, journalEntryLines.accountId),
            eq(accountNodes.companyId, entry.companyId),
          ),
        )
        .where(
          corrected
            ? inArray(journalEntryLines.journalEntryId, [entryId, corrected.id])
            : eq(journalEntryLines.journalEntryId, entryId),
        )
        .orderBy(journalEntryLines.sortOrder);

      const lines = entryLines.filter((line) => line.entryId === entryId);
      const currency = (company?.currency ?? "EUR").toUpperCase();
      const expense = expenseFromLines(lines, currency);
      const previous =
        expense && corrected
          ? expenseFromLines(
              entryLines.filter((line) => line.entryId === corrected.id),
              currency,
            )
          : undefined;

      return success({
        result: {
          id: entry.id,
          companyId: entry.companyId,
          periodId: entry.periodId,
          entryNumber: entry.entryNumber,
          date: entry.date,
          description: readableEntryText(entry.description, locale),
          memo: entry.memo ?? null,
          status: entry.status,
          sourceType: entry.sourceType,
          sourceId: supplierPosting
            ? (sourceBill?.id ?? null)
            : (entry.sourceId ?? null),
          supplierBill:
            sourceBill && supplierPosting
              ? {
                  ...sourceBill,
                  posting: supplierPosting,
                  systemDescription:
                    entry.description ===
                    `${supplierPosting === "approval" ? "AP bill" : "AP payment"}: ${sourceBill.supplierName}`,
                }
              : undefined,
          customerInvoice,
          postedAt: entry.postedAt ?? null,
          reversalOfId:
            linkedEntries.find((link) => link.relation === "original")?.id ??
            null,
          linkedEntries,
          correctable: correctable && canWriteJournal(authResult.data.role),
          expense: expense && { ...expense, previousAmount: previous?.amount },
          lines: lines.map((line) => ({
            lineId: line.lineId,
            accountId: line.accountId,
            accountCode: line.accountCode,
            lineType: line.lineType,
            amount: line.amount,
            currency: line.currency,
            accountName:
              line.accountCode && line.accountName
                ? templateAccountLabel(
                    company?.country,
                    line.accountCode,
                    line.accountName,
                    locale,
                  )
                : line.accountName,
            lineDescription:
              line.lineDescription &&
              readableEntryText(line.lineDescription, locale),
          })),
        },
      });
    } catch (error) {
      logger.error("Error getting journal entry", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

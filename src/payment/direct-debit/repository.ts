import "server-only";

import { desc, eq, sql } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { formatCentsDecimal as centsToAmount } from "@/payment/bill/payment-batch/sepa-pain001";
import { paymentInvoices } from "@/payment/db";

import {
  directDebitCollectionItems,
  directDebitCollections,
  sepaMandates,
} from "./db";
import type { DirectDebitRequest, DirectDebitResponse } from "./definition";
import { DirectDebitItemStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  earliestCollectionDate,
  loadCollectionCandidates,
  loadDirectDebitContext,
  loadMandates,
  todayIso,
} from "./server";

export function canManageDirectDebit(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export class DirectDebitRepository {
  static async overview(
    data: DirectDebitRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DirectDebitResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const context = await loadDirectDebitContext(db, data.companyId);
      if (!context) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const today = todayIso();
      const earliest = earliestCollectionDate(context.profile, today);
      const collectionDate =
        data.collectionDate && data.collectionDate > earliest
          ? data.collectionDate
          : earliest;

      const mandates = await loadMandates(
        db,
        data.companyId,
        today,
        context.profile,
      );
      const candidates = context.profile.available
        ? await loadCollectionCandidates(
            db,
            data.companyId,
            collectionDate,
            context.profile,
          )
        : [];
      const collections = await db
        .select({
          id: directDebitCollections.id,
          collectionNumber: directDebitCollections.collectionNumber,
          collectionDate: directDebitCollections.collectionDate,
          total: directDebitCollections.total,
          itemCount: directDebitCollections.itemCount,
          fileName: directDebitCollections.fileName,
          createdAt: directDebitCollections.createdAt,
          returnedCount:
            sql<number>`(select count(*) from ${directDebitCollectionItems} where ${directDebitCollectionItems.collectionId} = ${directDebitCollections.id} and ${directDebitCollectionItems.status} = ${DirectDebitItemStatus.RETURNED})`.mapWith(
              Number,
            ),
        })
        .from(directDebitCollections)
        .where(eq(directDebitCollections.companyId, data.companyId))
        .orderBy(desc(directDebitCollections.collectionDate))
        .limit(50);
      const items = await db
        .select({
          id: directDebitCollectionItems.id,
          collectionNumber: directDebitCollections.collectionNumber,
          invoiceNumber: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.id}::text)`,
          partnerName: contactPartners.name,
          amount: directDebitCollectionItems.amount,
          sequenceType: directDebitCollectionItems.sequenceType,
          status: directDebitCollectionItems.status,
          returnReason: directDebitCollectionItems.returnReason,
        })
        .from(directDebitCollectionItems)
        .innerJoin(
          directDebitCollections,
          eq(
            directDebitCollections.id,
            directDebitCollectionItems.collectionId,
          ),
        )
        .innerJoin(
          paymentInvoices,
          eq(paymentInvoices.id, directDebitCollectionItems.invoiceId),
        )
        .innerJoin(
          sepaMandates,
          eq(sepaMandates.id, directDebitCollectionItems.mandateId),
        )
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, sepaMandates.partnerId),
        )
        .where(eq(directDebitCollectionItems.companyId, data.companyId))
        .orderBy(
          desc(directDebitCollections.collectionDate),
          desc(directDebitCollectionItems.createdAt),
        )
        .limit(100);

      return success({
        profile: {
          country: context.profile.country,
          available: context.profile.available,
          currency: context.profile.currency,
          preNotificationDays: context.profile.preNotificationDays,
          leadBusinessDays: context.profile.leadBusinessDays,
          mandateExpiryMonths: context.profile.mandateExpiryMonths,
          earliestCollectionDate: earliest,
          legalBasis: context.profile.legalBasis,
        },
        collectionDateOut: collectionDate,
        creditorId: context.creditorId,
        creditorIban: context.creditorIban,
        canManage: canManageDirectDebit(member.data.role),
        mandates,
        candidates: candidates.map((row) => ({
          invoiceId: row.invoiceId,
          invoiceNumber: row.invoiceNumber,
          invoiceDate: row.invoiceDate,
          dueDate: row.dueDate,
          partnerName: row.partnerName,
          currency: row.currency,
          amount: centsToAmount(row.openCents),
          mandateReference: row.mandateReference,
          sequenceType: row.sequenceType,
          skipReason: row.skipReason,
        })),
        collections: collections.map((row) => ({
          ...row,
          createdAt: row.createdAt.toISOString().slice(0, 10),
        })),
        items,
      });
    } catch (error) {
      logger.error("Failed to load direct debit overview", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

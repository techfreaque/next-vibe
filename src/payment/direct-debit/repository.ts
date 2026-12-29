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
import { canManageCompanyDocuments } from "@/finance/document-company-scope";

import { directDebitCollectionItems, directDebitCollections } from "./db";
import type { DirectDebitRequest, DirectDebitResponse } from "./definition";
import { DirectDebitItemStatus, MandateStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  candidateOut,
  earliestCollectionDate,
  loadCollectionCandidates,
  loadDirectDebitContext,
  loadMandates,
  todayIso,
} from "./shared/load";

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
      const [mandates, candidates, collections] = await Promise.all([
        loadMandates(db, data.companyId, today, context.profile),
        context.profile.available
          ? loadCollectionCandidates(
              db,
              data.companyId,
              collectionDate,
              context.profile,
            )
          : [],
        db
          .select({
            id: directDebitCollections.id,
            collectionNumber: directDebitCollections.collectionNumber,
            collectionDate: directDebitCollections.collectionDate,
            createdAt: directDebitCollections.createdAt,
            itemCount: directDebitCollections.itemCount,
            returnedCount:
              sql<number>`(select count(*) from ${directDebitCollectionItems} where ${directDebitCollectionItems.collectionId} = ${directDebitCollections.id} and ${directDebitCollectionItems.status} = ${DirectDebitItemStatus.RETURNED})`.mapWith(
                Number,
              ),
            total: directDebitCollections.total,
            currency: directDebitCollections.currency,
            fileName: directDebitCollections.fileName,
          })
          .from(directDebitCollections)
          .where(eq(directDebitCollections.companyId, data.companyId))
          .orderBy(
            desc(directDebitCollections.collectionDate),
            desc(directDebitCollections.collectionNumber),
          ),
      ]);
      const withReturns = collections.filter((row) => row.returnedCount > 0);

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
        canManage: canManageCompanyDocuments(member.data.role),
        canSetup:
          member.data.role === CompanyMemberRole.OWNER ||
          member.data.role === CompanyMemberRole.ADMIN,
        activeMandates: mandates.filter(
          ({ status }) => status === MandateStatus.ACTIVE,
        ).length,
        withReturnsCount: withReturns.length,
        candidates: candidates.map(candidateOut),
        collections: (data.withReturns ? withReturns : collections).map(
          (row) => ({
            ...row,
            createdAt: row.createdAt.toISOString().slice(0, 10),
          }),
        ),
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

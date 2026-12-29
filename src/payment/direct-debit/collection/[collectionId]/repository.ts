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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";

import { directDebitCollections } from "../../db";
import { scopedTranslation } from "../../i18n";
import { loadCollectedItems } from "../../shared/load";
import type { CollectionRecordResponse } from "./definition";

export class CollectionRecordRepository {
  static async get(
    collectionId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CollectionRecordResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [stored] = await db
        .select()
        .from(directDebitCollections)
        .where(eq(directDebitCollections.id, collectionId))
        .limit(1);
      if (!stored) {
        return fail({
          message: t("collection.errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        stored.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const canManage = canManageCompanyDocuments(member.data.role);
      return success({
        companyId: stored.companyId,
        collectionNumber: stored.collectionNumber,
        collectionDate: stored.collectionDate,
        createdAt: stored.createdAt.toISOString().slice(0, 10),
        creditorId: stored.creditorId,
        total: stored.total,
        currency: stored.currency,
        fileName: stored.fileName,
        sha256: stored.xmlSha256,
        // The file holds the bank details of every customer in it.
        content: canManage ? stored.xml : null,
        canManage,
        items: await loadCollectedItems(db, { collectionId }),
      });
    } catch (error) {
      logger.error(
        "Failed to load a direct debit collection",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

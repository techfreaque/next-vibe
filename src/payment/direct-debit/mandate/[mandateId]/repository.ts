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

import { sepaMandates } from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  loadCollectedItems,
  loadDirectDebitContext,
  loadMandates,
  todayIso,
} from "../../shared/load";
import type { MandateRecordResponse } from "./definition";

export class MandateRecordRepository {
  static async get(
    mandateId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MandateRecordResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [owner] = await db
        .select({ companyId: sepaMandates.companyId })
        .from(sepaMandates)
        .where(eq(sepaMandates.id, mandateId))
        .limit(1);
      if (!owner) {
        return fail({
          message: t("mandate.errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        owner.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const context = await loadDirectDebitContext(db, owner.companyId);
      const [mandate] = context
        ? await loadMandates(
            db,
            owner.companyId,
            todayIso(),
            context.profile,
            mandateId,
          )
        : [];
      if (!mandate) {
        return fail({
          message: t("mandate.errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({
        companyId: owner.companyId,
        mandate,
        canManage: canManageCompanyDocuments(member.data.role),
        items: await loadCollectedItems(db, { mandateId }),
      });
    } catch (error) {
      logger.error("Failed to load a SEPA mandate", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

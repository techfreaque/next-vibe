import "server-only";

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

import { MandateStatus, type MandateStatusValue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  loadDirectDebitContext,
  loadMandates,
  todayIso,
} from "../../shared/load";
import type { MandateListRequest, MandateListResponse } from "./definition";

export class MandateListRepository {
  static async list(
    data: MandateListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MandateListResponse>> {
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
      const mandates = await loadMandates(
        db,
        data.companyId,
        todayIso(),
        context.profile,
      );
      const count = (status: MandateStatusValue): number =>
        mandates.filter((mandate) => mandate.status === status).length;
      return success({
        canManage:
          context.profile.available &&
          canManageCompanyDocuments(member.data.role),
        activeCount: count(MandateStatus.ACTIVE),
        expiredCount: count(MandateStatus.EXPIRED),
        revokedCount: count(MandateStatus.REVOKED),
        mandates: mandates.filter(
          (mandate) => !data.status || mandate.status === data.status,
        ),
      });
    } catch (error) {
      logger.error("Failed to load the SEPA mandates", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

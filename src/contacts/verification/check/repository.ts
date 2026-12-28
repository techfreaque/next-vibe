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

import { scopedTranslation } from "../i18n";
import { partnerVerificationCountry } from "../shared/profile";
import {
  loadVerifiablePartner,
  loadVerifyingCompany,
  verifyPartner,
} from "../shared/repository";
import type {
  VerificationCheckRequest,
  VerificationCheckResponse,
} from "./definition";

export class VerificationCheckRepository {
  static async check(
    data: VerificationCheckRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VerificationCheckResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      const company = await loadVerifyingCompany(db, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const partner = await loadVerifiablePartner(
        db,
        data.companyId,
        data.partnerId,
      );
      if (!partner) {
        return fail({
          message: t("errors.partnerNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const results = await verifyPartner({
        client: db,
        companyId: data.companyId,
        partner,
        companyVatNumber: company.vatNumber,
        kinds:
          data.checkKinds && data.checkKinds.length > 0
            ? data.checkKinds
            : null,
        userId,
        logger,
      });

      logger.info("Contact verified in public registers", {
        companyId: data.companyId,
        partnerId: partner.id,
        checks: results.length,
        userId,
      });

      return success({
        scopeCompanyId: data.companyId,
        partnerName: partner.name,
        country: partnerVerificationCountry(partner.country, partner.vatNumber),
        results,
      });
    } catch (error) {
      logger.error("Error verifying contact", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

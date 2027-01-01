/**
 * Company Update Repository
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { toCompanyLogo } from "../../_shared/logo";
import { CompaniesRepository } from "../../repository";
import type { CompanyUpdateRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class CompanyUpdateRepository {
  static async updateCompany(
    companyId: string,
    userId: string,
    data: CompanyUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<{ result: { id: string; name: string } }>> {
    const { logo, ...fields } = data.fields ?? {};
    const logoUrl = logo ? await toCompanyLogo(logo) : logo;
    if (logo && !logoUrl) {
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("patch.logo.notReadable"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    return CompaniesRepository.updateCompany(
      companyId,
      userId,
      { ...fields, logoUrl },
      logger,
      locale,
    );
  }
}

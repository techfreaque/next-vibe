import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompaniesRepository } from "@/companies/repository";

interface NewsletterCompany {
  id: string;
  name: string;
  email: string | null;
}

export async function readNewsletterScope(
  companyId: string | undefined,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  forbidden: TranslatedKeyType,
): Promise<ResponseType<NewsletterCompany | null>> {
  if (!companyId) {
    return user.roles.includes(UserPermissionRole.ADMIN)
      ? success(null)
      : fail({ message: forbidden, errorType: ErrorResponseTypes.FORBIDDEN });
  }
  const company = await CompaniesRepository.getCompanyById(
    companyId,
    user.id,
    logger,
    locale,
  );
  if (!company.success) {
    return company;
  }
  const { id, name, email } = company.data;
  return success({ id, name, email });
}

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMemberRole } from "@/companies/enum";

import { type TaxWithholdingRecord, taxWithholdingRecords } from "../../db";
import {
  intlFail,
  type IntlTaxCompany,
  loadIntlTaxCompany,
} from "../../shared/company";

/** One entry with its company. A stranger learns nothing, not even that it exists. */
export async function loadWithholdingRecord(
  recordId: string,
  userId: string,
  minimumRole: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole],
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<{ record: TaxWithholdingRecord; company: IntlTaxCompany }>
> {
  const [record] = await db
    .select()
    .from(taxWithholdingRecords)
    .where(eq(taxWithholdingRecords.id, recordId));
  const company = record
    ? await loadIntlTaxCompany(
        userId,
        record.companyId,
        minimumRole,
        logger,
        locale,
      )
    : null;
  if (!record || !company) {
    return intlFail(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  }
  if (!company.success) {
    return company.errorType === ErrorResponseTypes.FORBIDDEN
      ? intlFail(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        )
      : company;
  }
  return success({ record, company: company.data });
}

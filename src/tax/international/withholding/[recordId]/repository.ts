import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { taxWithholdingRecords } from "../../db";
import { intlFail, loadIntlTaxCompany } from "../../shared/company";
import { toRecordView } from "../shared/record-view";
import type { WithholdingRecordResponse } from "./definition";

export class WithholdingRecordRepository {
  static async get(
    recordId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingRecordResponse>> {
    const missing = intlFail<WithholdingRecordResponse>(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
    try {
      const [record] = await db
        .select()
        .from(taxWithholdingRecords)
        .where(eq(taxWithholdingRecords.id, recordId));
      if (!record) {
        return missing;
      }
      const company = await loadIntlTaxCompany(
        userId,
        record.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        // A stranger learns nothing about the entry, not even that it exists.
        return company.errorType === ErrorResponseTypes.FORBIDDEN
          ? missing
          : company;
      }
      return success({
        companyId: record.companyId,
        canWrite: company.data.canWrite,
        record: toRecordView(record),
      });
    } catch (error) {
      logger.error("Withholding record failed", parseError(error));
      return intlFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

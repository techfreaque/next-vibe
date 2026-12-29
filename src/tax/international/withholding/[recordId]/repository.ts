import "server-only";

import { eq, or } from "drizzle-orm";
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
import { intlFail } from "../../shared/company";
import { getWithholdingRules } from "../../shared/country-rules";
import { INCOME_KEYS } from "../shared/income-keys";
import { loadWithholdingRecord } from "../shared/load-record";
import { toRecordView } from "../shared/record-view";
import type { WithholdingRecordResponse } from "./definition";

export class WithholdingRecordRepository {
  static async get(
    recordId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingRecordResponse>> {
    try {
      const found = await loadWithholdingRecord(
        recordId,
        userId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!found.success) {
        return found;
      }
      const { record, company } = found.data;
      const followUps = await db
        .select({
          id: taxWithholdingRecords.id,
          reversesRecordId: taxWithholdingRecords.reversesRecordId,
        })
        .from(taxWithholdingRecords)
        .where(
          or(
            eq(taxWithholdingRecords.reversesRecordId, record.id),
            eq(taxWithholdingRecords.correctsRecordId, record.id),
          ),
        );
      const rules = getWithholdingRules(company.country);
      return success({
        companyId: record.companyId,
        canWrite: company.canWrite,
        nonCooperative:
          record.statutoryRatePpm !== null &&
          record.statutoryRatePpm === rules?.nonCooperativeRatePpm &&
          record.statutoryRatePpm !==
            rules.rates[INCOME_KEYS[record.incomeType]],
        counterRecordId:
          followUps.find((row) => row.reversesRecordId)?.id ?? null,
        correctedRecordId:
          followUps.find((row) => !row.reversesRecordId)?.id ?? null,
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

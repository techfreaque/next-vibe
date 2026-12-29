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

import { RfqStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { sourcingCompany } from "../../server";
import { loadRfqHeaders } from "../server";
import type { RfqsRequest, RfqsResponse } from "./definition";

export class RfqsRepository {
  static async list(
    data: RfqsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await sourcingCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const all = await loadRfqHeaders(db, data.companyId, {});
      return success({
        canBuy: company.data.canBuy,
        openCount: all.filter(({ status }) => status === RfqStatus.OPEN).length,
        rfqs: data.status
          ? all.filter(({ status }) => status === data.status)
          : all,
      });
    } catch (error) {
      logger.error("Failed to list requests for quotation", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

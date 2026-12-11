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

import { scopedTranslation } from "../../i18n";
import { sourcingCompany } from "../../server";
import { loadRequisitionHeaders } from "../server";
import type { RequisitionsRequest, RequisitionsResponse } from "./definition";

export class RequisitionsRepository {
  static async list(
    data: RequisitionsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RequisitionsResponse>> {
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
      return success({
        canApprove: company.data.canApprove,
        canBuy: company.data.canBuy,
        requisitions: await loadRequisitionHeaders(db, data.companyId, {
          status: data.status,
          requestedByUserId: data.mine ? userId : undefined,
        }),
      });
    } catch (error) {
      logger.error("Failed to list purchase requisitions", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

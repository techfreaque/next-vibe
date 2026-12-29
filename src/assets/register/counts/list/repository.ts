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
import { registerCompany } from "../../server";
import { loadCountHeaders } from "../server";
import type { AssetCountsRequest, AssetCountsResponse } from "./definition";

export class AssetCountsRepository {
  static async list(
    data: AssetCountsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AssetCountsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await registerCompany(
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
        canManage: company.data.canManage,
        counts: (await loadCountHeaders(db, data.companyId)).map(
          ({ tallies, ...count }) => ({ ...count, ...tallies }),
        ),
      });
    } catch (error) {
      logger.error("Failed to list asset counts", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * Replenishment Repository
 */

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

import { canWriteReplenishment, resolveReplenishmentCompany } from "./access";
import { replenishmentRows } from "./compute";
import type {
  ReplenishmentRequestOutput,
  ReplenishmentResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class ReplenishmentRepository {
  static async report(
    userId: string,
    data: ReplenishmentRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReplenishmentResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveReplenishmentCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({ selectedCompanyId: null, canWrite: false, rows: [] });
      }
      const { companyId, role } = access.data;
      const rows = await replenishmentRows(db, companyId, userId, {
        warehouseId: data.warehouseId,
        vendorId: data.vendorId,
        noVendor: data.noVendor,
        search: data.search,
      });
      return success({
        selectedCompanyId: companyId,
        canWrite: canWriteReplenishment(role),
        rows,
      });
    } catch (error) {
      logger.error("Failed to compute replenishment", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

import "server-only";

import { sql } from "drizzle-orm";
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

import { fixedAssetPolicies } from "../../db";
import { scopedTranslation } from "../../i18n";
import { registerCompany } from "../../server";
import type {
  LowValuePolicyRequest,
  LowValuePolicyResponse,
} from "./definition";

export class LowValuePolicyRepository {
  static async save(
    data: LowValuePolicyRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LowValuePolicyResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const company = await registerCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const [row] = await db
        .insert(fixedAssetPolicies)
        .values({
          companyId: data.companyId,
          lowValueThreshold: data.threshold,
          currency: data.currency,
          updatedByUserId: userId,
        })
        .onConflictDoUpdate({
          target: fixedAssetPolicies.companyId,
          set: {
            lowValueThreshold: data.threshold,
            currency: data.currency,
            updatedByUserId: userId,
            revision: sql`${fixedAssetPolicies.revision} + 1`,
            updatedAt: new Date(),
          },
        })
        .returning({
          threshold: fixedAssetPolicies.lowValueThreshold,
          currency: fixedAssetPolicies.currency,
        });
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({
        savedThreshold: row.threshold,
        savedCurrency: row.currency,
      });
    } catch (error) {
      logger.error("Failed to save the low-value policy", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

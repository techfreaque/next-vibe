/**
 * CRM Stage Create Repository
 * Appends a stage after the last one of the company's pipeline.
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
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

import { crmStages } from "../../db";
import { scopedTranslation } from "../../i18n";
import { resolveCrmCompany } from "../../shared/access";
import { ensureDefaultStages } from "../shared/stages";
import { stageSummary } from "../shared/summary";
import type {
  CrmStageCreateRequestOutput,
  CrmStageCreateResponseOutput,
} from "./definition";

export class CrmStageCreateRepository {
  static async createStage(
    userId: string,
    data: CrmStageCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmStageCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveCrmCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return fail({
          message: t("errors.noCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = access.data;
      await ensureDefaultStages(companyId);
      const [last] = await db
        .select({
          value: sql<number>`coalesce(max(${crmStages.sequence}), 0)`.mapWith(
            Number,
          ),
        })
        .from(crmStages)
        .where(eq(crmStages.companyId, companyId));
      const [stage] = await db
        .insert(crmStages)
        .values({
          companyId,
          name: data.name,
          sequence: (last?.value ?? 0) + 10,
          probability: data.probability,
          isWonStage: data.isWonStage ?? false,
          isFolded: data.isFolded ?? false,
        })
        .returning();
      if (!stage) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ stage: stageSummary(stage, t) });
    } catch (error) {
      logger.error("Failed to create CRM stage", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

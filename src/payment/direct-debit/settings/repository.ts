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
import { CompanyAuthRepository } from "@/companies/repository";

import { directDebitSettings } from "../db";
import { scopedTranslation } from "../i18n";
import { loadDirectDebitContext } from "../shared/load";
import { isValidCreditorId, normalizeCreditorId } from "../shared/profile";
import type {
  DirectDebitSettingsRequest,
  DirectDebitSettingsResponse,
} from "./definition";

export class DirectDebitSettingsRepository {
  static async save(
    data: DirectDebitSettingsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DirectDebitSettingsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const creditorId = normalizeCreditorId(data.creditorId);
      if (!isValidCreditorId(creditorId)) {
        return fail({
          message: t("settings.errors.badCreditorId"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      await db
        .insert(directDebitSettings)
        .values({
          companyId: data.companyId,
          creditorId,
          updatedByUserId: userId,
        })
        .onConflictDoUpdate({
          target: directDebitSettings.companyId,
          set: { creditorId, updatedByUserId: userId, updatedAt: new Date() },
        });
      const context = await loadDirectDebitContext(db, data.companyId);
      return success({
        creditorIdOut: creditorId,
        creditorIban: context?.creditorIban ?? null,
      });
    } catch (error) {
      logger.error("Failed to save direct debit settings", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

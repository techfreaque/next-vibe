import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { runDueAccrualInstallments } from "../engine";
import { YEAR_MONTH_REGEX } from "../enum";
import { scopedTranslation } from "../i18n";
import type { AccrualsRunRequest, AccrualsRunResponse } from "./definition";

export class AccrualsRunRepository {
  static async runDue(params: {
    userId?: string;
    userRoles?: readonly UserRoleValue[];
    platform: Platform;
    data: AccrualsRunRequest;
    logger: EndpointLogger;
    locale: CountryLanguage;
  }): Promise<ResponseType<AccrualsRunResponse>> {
    const { t } = scopedTranslation.scopedT(params.locale);

    if (
      params.data.asOfMonth &&
      !YEAR_MONTH_REGEX.test(params.data.asOfMonth)
    ) {
      return fail({
        message: t("errors.invalidMonth"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const isCron = params.platform === Platform.CRON;
    if (!isCron) {
      if (!params.userId) {
        return fail({
          message: t("errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }
      if (params.data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          params.userId,
          params.data.companyId,
          CompanyMemberRole.ACCOUNTANT,
          params.logger,
          params.locale,
        );
        if (!auth.success) {
          return auth;
        }
      } else if (!params.userRoles?.includes(UserRole.ADMIN)) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
    }

    const onlyAutoPost = isCron || !params.data.companyId;

    try {
      const summary = await runDueAccrualInstallments({
        companyId: params.data.companyId,
        scheduleId: params.data.scheduleId,
        asOfMonth: params.data.asOfMonth,
        dryRun: params.data.dryRun,
        onlyAutoPost,
        postedByUserId: isCron ? undefined : params.userId,
        logger: params.logger,
        locale: params.locale,
      });

      return success({
        asOfMonthResult: summary.asOfMonth,
        preview: summary.preview,
        processedCount: summary.processedCount,
        postedCount: summary.postedCount,
        previewCount: summary.previewCount,
        skippedCount: summary.skippedCount,
        failedCount: summary.failedCount,
        completedScheduleCount: summary.completedScheduleCount,
        items: summary.items,
      });
    } catch (error) {
      params.logger.error(
        "Failed to run accrual journal installments",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

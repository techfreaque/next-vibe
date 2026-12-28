import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { UserRole, type UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { scopedTranslation } from "../i18n";
import { runDueRecurringInvoices } from "../shared/engine";
import type { RecurringRunRequest, RecurringRunResponse } from "./definition";

export class RecurringRunRepository {
  static async runDue(
    user: { id: string; roles: readonly UserRoleValue[] },
    data: RecurringRunRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringRunResponse>> {
    const userId = user.id;
    // Without a company the run covers every company: platform admins only.
    if (!data.companyId && !user.roles.includes(UserRole.ADMIN)) {
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (data.companyId) {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
    }
    const summary = await runDueRecurringInvoices({
      companyId: data.companyId,
      asOfDate: data.asOfDate,
      dryRun: data.dryRun,
      actorUserId: userId,
      logger,
      locale,
    });
    return success(summary);
  }
}

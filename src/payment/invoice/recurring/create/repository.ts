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
import type { UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { recurringInvoiceSchedules } from "@/payment/db";

import { scopedTranslation } from "../i18n";
import {
  prepareRecurringSchedule,
  switchOnWithFirstSchedule,
} from "../shared/schedule";
import type {
  RecurringCreateRequest,
  RecurringCreateResponse,
} from "./definition";

export class RecurringCreateRepository {
  static async createSchedule(
    user: { id: string; roles: readonly UserRoleValue[] },
    data: RecurringCreateRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { companyId, isEnabled } = data;
    const auth = await CompanyAuthRepository.requireMember(
      user.id,
      companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }
    try {
      return await db.transaction(async (tx) => {
        const prepared = await prepareRecurringSchedule(tx, {
          companyId,
          userId: user.id,
          callerRoles: user.roles,
          data,
          locale,
        });
        if (!prepared.success) {
          return prepared;
        }
        const [created] = await tx
          .insert(recurringInvoiceSchedules)
          .values({
            ...prepared.data,
            companyId,
            isEnabled,
            createdByUserId: user.id,
          })
          .returning({ id: recurringInvoiceSchedules.id });
        if (isEnabled) {
          await switchOnWithFirstSchedule(tx, {
            companyId,
            scheduleId: created.id,
            member: auth.data,
          });
        }
        return success({ scheduleId: created.id });
      });
    } catch (error) {
      logger.error("Failed to create the recurring invoice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

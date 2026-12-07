/**
 * Time Off Type Create Repository
 * OWNER/ADMIN add types; the code is unique per company.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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

import { hrTimeOffTypes } from "../../../db";
import { TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { hrServerError, requireHrMember } from "../../../shared/access";
import {
  ensureDefaultTimeOffTypes,
  timeOffTypeName,
} from "../../../shared/time-off";
import type {
  TimeOffTypeCreateRequestOutput,
  TimeOffTypeCreateResponseOutput,
} from "./definition";

export class TimeOffTypeCreateRepository {
  static async createType(
    data: TimeOffTypeCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffTypeCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await requireHrMember(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      return await db.transaction(async (tx) => {
        // The defaults come first, so a custom type never blocks them.
        await ensureDefaultTimeOffTypes(tx, data.companyId);
        const code = data.code.trim().toUpperCase();
        const [taken] = await tx
          .select({ id: hrTimeOffTypes.id })
          .from(hrTimeOffTypes)
          .where(
            and(
              eq(hrTimeOffTypes.companyId, data.companyId),
              eq(hrTimeOffTypes.code, code),
            ),
          )
          .limit(1);
        if (taken) {
          return fail({
            message: t("errors.duplicateCode", { code }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [created] = await tx
          .insert(hrTimeOffTypes)
          .values({
            companyId: data.companyId,
            name: data.name.trim(),
            code,
            unit: data.unit ?? TimeOffUnit.DAYS,
            isPaid: data.isPaid ?? true,
            requiresApproval: data.requiresApproval ?? true,
            requiresAllocation: data.requiresAllocation ?? true,
            sortOrder: data.sortOrder ?? 100,
          })
          .returning();
        if (!created) {
          return hrServerError(locale);
        }
        logger.info("Time off type created", { typeId: created.id });
        return success({
          type: {
            id: created.id,
            companyId: created.companyId,
            name: timeOffTypeName(created.name, locale),
            code: created.code,
            unit: created.unit,
            isActive: created.isActive,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to create time off type", parseError(error));
      return hrServerError(locale);
    }
  }
}

/**
 * Time Off Type Update Repository
 * OWNER/ADMIN change a type. A changed name replaces the translated default.
 */

import "server-only";

import { eq } from "drizzle-orm";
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

import {
  hrTimeOffAllocations,
  hrTimeOffRequests,
  hrTimeOffTypes,
} from "../../../../db";
import { scopedTranslation } from "../../../../i18n";
import { hrServerError, loadTimeOffType } from "../../../../shared/access";
import { timeOffTypeName } from "../../../../shared/time-off";
import type {
  TimeOffTypeUpdateRequestOutput,
  TimeOffTypeUpdateResponseOutput,
} from "./definition";

export class TimeOffTypeUpdateRepository {
  static async updateType(
    typeId: string,
    data: TimeOffTypeUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffTypeUpdateResponseOutput>> {
    try {
      const access = await loadTimeOffType(
        typeId,
        userId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const type = access.data.row;
      const { t } = scopedTranslation.scopedT(locale);
      // Allocations and requests are amounts in the type's unit: switching
      // days to hours would silently reinterpret them.
      if (data.unit !== undefined && data.unit !== type.unit) {
        const [allocation] = await db
          .select({ id: hrTimeOffAllocations.id })
          .from(hrTimeOffAllocations)
          .where(eq(hrTimeOffAllocations.typeId, type.id))
          .limit(1);
        const [request] = allocation
          ? []
          : await db
              .select({ id: hrTimeOffRequests.id })
              .from(hrTimeOffRequests)
              .where(eq(hrTimeOffRequests.typeId, type.id))
              .limit(1);
        if (allocation || request) {
          return fail({
            message: t("errors.unitInUse"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
      }
      // Saving the displayed default name unchanged keeps it translatable.
      const name =
        data.name === undefined ||
        data.name.trim() === timeOffTypeName(type.name, locale)
          ? undefined
          : data.name.trim();
      const [updated] = await db
        .update(hrTimeOffTypes)
        .set({
          name,
          unit: data.unit,
          isPaid: data.isPaid,
          requiresApproval: data.requiresApproval,
          requiresAllocation: data.requiresAllocation,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
          updatedAt: new Date(),
        })
        .where(eq(hrTimeOffTypes.id, type.id))
        .returning();
      if (!updated) {
        return hrServerError(locale);
      }
      logger.info("Time off type updated", { typeId });
      return success({
        type: {
          id: updated.id,
          companyId: updated.companyId,
          name: timeOffTypeName(updated.name, locale),
          code: updated.code,
          unit: updated.unit,
          isActive: updated.isActive,
        },
      });
    } catch (error) {
      logger.error("Failed to update time off type", parseError(error));
      return hrServerError(locale);
    }
  }
}

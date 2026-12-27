/**
 * Time Off Type List Repository
 * Creates the default types once, then lists them in their sort order with
 * default names in the viewer's language.
 */

import "server-only";

import { and, asc, count, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage } from "@/finance/document-list";

import { hrTimeOffTypes } from "../../../db";
import { HrStatusFilter } from "../../../enum";
import {
  hrServerError,
  isHrAdmin,
  resolveHrCompany,
} from "../../../shared/access";
import {
  ensureDefaultTimeOffTypes,
  timeOffTypeName,
} from "../../../shared/time-off";
import type {
  TimeOffTypeListRequestOutput,
  TimeOffTypeListResponseOutput,
} from "./definition";

export class TimeOffTypeListRepository {
  static async listTypes(
    data: TimeOffTypeListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffTypeListResponseOutput>> {
    try {
      const resolved = await resolveHrCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      if (!member) {
        return success({
          total: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          canWrite: false,
          types: [],
        });
      }
      const companyId = member.companyId;
      await ensureDefaultTimeOffTypes(db, companyId);
      const where = and(
        eq(hrTimeOffTypes.companyId, companyId),
        data.status === HrStatusFilter.ACTIVE
          ? eq(hrTimeOffTypes.isActive, true)
          : data.status === HrStatusFilter.ARCHIVED
            ? eq(hrTimeOffTypes.isActive, false)
            : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(hrTimeOffTypes)
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: hrTimeOffTypes.id,
          name: hrTimeOffTypes.name,
          code: hrTimeOffTypes.code,
          unit: hrTimeOffTypes.unit,
          isPaid: hrTimeOffTypes.isPaid,
          requiresApproval: hrTimeOffTypes.requiresApproval,
          requiresAllocation: hrTimeOffTypes.requiresAllocation,
          sortOrder: hrTimeOffTypes.sortOrder,
          isActive: hrTimeOffTypes.isActive,
        })
        .from(hrTimeOffTypes)
        .where(where)
        .orderBy(asc(hrTimeOffTypes.sortOrder), asc(hrTimeOffTypes.code))
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);
      const canEdit = isHrAdmin(member.role);
      return success({
        total,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: canEdit,
        types: rows.map((row) => ({
          ...row,
          name: timeOffTypeName(row.name, locale),
          canEdit,
        })),
      });
    } catch (error) {
      logger.error("Failed to list time off types", parseError(error));
      return hrServerError(locale);
    }
  }
}

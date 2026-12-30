/**
 * Time Off Allocation List Repository
 * OWNER, ADMIN and ACCOUNTANT see every allocation; other members see their
 * own and their direct reports'.
 */

import "server-only";

import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage } from "@/finance/document-list";

import { hrEmployees, hrTimeOffAllocations, hrTimeOffTypes } from "../../../db";
import {
  canSeePrivate,
  directReportIds,
  hrServerError,
  isHrAdmin,
  linkedEmployeeIds,
  resolveHrCompany,
} from "../../../shared/access";
import { roundAmount, timeOffTypeName } from "../../../shared/time-off";
import type {
  AllocationListRequestOutput,
  AllocationListResponseOutput,
} from "./definition";

export class AllocationListRepository {
  static async listAllocations(
    data: AllocationListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AllocationListResponseOutput>> {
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
      const empty = {
        total: 0,
        ...documentPage(0, data.page, data.pageSize),
        selectedCompanyId: member?.companyId ?? null,
        canWrite: member ? isHrAdmin(member.role) : false,
        allocations: [],
      };
      if (!member) {
        return success(empty);
      }
      const companyId = member.companyId;
      const visibleIds = canSeePrivate(member.role)
        ? null
        : [
            ...(await linkedEmployeeIds(db, companyId, userId)),
            ...(await directReportIds(db, companyId, userId)),
          ];
      if (visibleIds && visibleIds.length === 0) {
        return success(empty);
      }
      const where = and(
        eq(hrTimeOffAllocations.companyId, companyId),
        visibleIds
          ? inArray(hrTimeOffAllocations.employeeId, visibleIds)
          : undefined,
        data.employeeId
          ? eq(hrTimeOffAllocations.employeeId, data.employeeId)
          : undefined,
        data.typeId ? eq(hrTimeOffAllocations.typeId, data.typeId) : undefined,
        data.year ? eq(hrTimeOffAllocations.year, data.year) : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(hrTimeOffAllocations)
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: hrTimeOffAllocations.id,
          employeeId: hrTimeOffAllocations.employeeId,
          employeeName: hrEmployees.name,
          typeId: hrTimeOffAllocations.typeId,
          typeName: hrTimeOffTypes.name,
          unit: hrTimeOffTypes.unit,
          year: hrTimeOffAllocations.year,
          amount: hrTimeOffAllocations.amount,
          note: hrTimeOffAllocations.note,
        })
        .from(hrTimeOffAllocations)
        .innerJoin(
          hrEmployees,
          eq(hrEmployees.id, hrTimeOffAllocations.employeeId),
        )
        .innerJoin(
          hrTimeOffTypes,
          eq(hrTimeOffTypes.id, hrTimeOffAllocations.typeId),
        )
        .where(where)
        .orderBy(
          desc(hrTimeOffAllocations.year),
          asc(hrEmployees.name),
          asc(hrTimeOffTypes.sortOrder),
          asc(hrTimeOffAllocations.createdAt),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);
      return success({
        ...empty,
        total,
        ...pagination,
        allocations: rows.map((row) => ({
          ...row,
          typeName: timeOffTypeName(row.typeName, locale),
          amount: roundAmount(Number(row.amount)),
        })),
      });
    } catch (error) {
      logger.error("Failed to list allocations", parseError(error));
      return hrServerError(locale);
    }
  }
}

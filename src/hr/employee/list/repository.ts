/**
 * Employee List Repository
 * The directory every member of the company may read; no private fields.
 */

import "server-only";

import { and, asc, count, eq, ilike, isNotNull, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage, documentSearchPattern } from "@/finance/document-list";

import { hrDepartments, hrEmployees } from "../../db";
import { HrStatusFilter } from "../../enum";
import {
  hrServerError,
  isHrAdmin,
  resolveHrCompany,
} from "../../shared/access";
import type {
  EmployeeListRequestOutput,
  EmployeeListResponseOutput,
} from "./definition";

export class EmployeeListRepository {
  static async listEmployees(
    data: EmployeeListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmployeeListResponseOutput>> {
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
          employees: [],
        });
      }
      const companyId = member.companyId;
      const manager = alias(hrEmployees, "manager");
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        eq(hrEmployees.companyId, companyId),
        data.status === HrStatusFilter.ACTIVE
          ? eq(hrEmployees.isActive, true)
          : data.status === HrStatusFilter.ARCHIVED
            ? eq(hrEmployees.isActive, false)
            : undefined,
        data.departmentId
          ? eq(hrEmployees.departmentId, data.departmentId)
          : undefined,
        data.employmentType
          ? eq(hrEmployees.employmentType, data.employmentType)
          : undefined,
        pattern
          ? or(
              ilike(hrEmployees.name, pattern),
              ilike(hrEmployees.employeeNumber, pattern),
              ilike(hrEmployees.jobTitle, pattern),
              ilike(hrEmployees.workEmail, pattern),
              ilike(hrEmployees.workPhone, pattern),
            )
          : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(hrEmployees)
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const employees = await db
        .select({
          id: hrEmployees.id,
          name: hrEmployees.name,
          employeeNumber: hrEmployees.employeeNumber,
          jobTitle: hrEmployees.jobTitle,
          departmentId: hrEmployees.departmentId,
          departmentName: hrDepartments.name,
          managerId: hrEmployees.managerId,
          managerName: manager.name,
          employmentType: hrEmployees.employmentType,
          startDate: hrEmployees.startDate,
          workEmail: hrEmployees.workEmail,
          workPhone: hrEmployees.workPhone,
          hasLogin: sql<boolean>`${isNotNull(hrEmployees.userId)}`,
          isActive: hrEmployees.isActive,
        })
        .from(hrEmployees)
        .leftJoin(hrDepartments, eq(hrDepartments.id, hrEmployees.departmentId))
        .leftJoin(manager, eq(manager.id, hrEmployees.managerId))
        .where(where)
        .orderBy(
          asc(sql`lower(coalesce(${hrDepartments.name}, ''))`),
          asc(sql`lower(${hrEmployees.name})`),
          asc(hrEmployees.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);

      return success({
        total,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: isHrAdmin(member.role),
        employees,
      });
    } catch (error) {
      logger.error("Failed to list employees", parseError(error));
      return hrServerError(locale);
    }
  }
}

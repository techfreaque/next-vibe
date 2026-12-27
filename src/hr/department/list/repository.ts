/**
 * Department List Repository
 * Loads the company's departments, orders them as a tree (parents before
 * their sub-departments) and pages the filtered result.
 */

import "server-only";

import { and, count, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage } from "@/finance/document-list";

import { hrDepartments, hrEmployees } from "../../db";
import { HrStatusFilter } from "../../enum";
import {
  hrServerError,
  isHrAdmin,
  resolveHrCompany,
} from "../../shared/access";
import type {
  DepartmentListRequestOutput,
  DepartmentListResponseOutput,
} from "./definition";

type Department = DepartmentListResponseOutput["departments"][number];

export class DepartmentListRepository {
  static async listDepartments(
    data: DepartmentListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DepartmentListResponseOutput>> {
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
          departments: [],
        });
      }
      const companyId = member.companyId;
      const rows = await db
        .select()
        .from(hrDepartments)
        .where(eq(hrDepartments.companyId, companyId));
      const heads = await db
        .select({ id: hrEmployees.id, name: hrEmployees.name })
        .from(hrEmployees)
        .where(eq(hrEmployees.companyId, companyId));
      const counts = await db
        .select({ departmentId: hrEmployees.departmentId, value: count() })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.companyId, companyId),
            eq(hrEmployees.isActive, true),
          ),
        )
        .groupBy(hrEmployees.departmentId);

      const byId = new Map(rows.map((row) => [row.id, row]));
      const headName = new Map(heads.map((head) => [head.id, head.name]));
      const chain = (id: string): string[] => {
        const names: string[] = [];
        const seen = new Set<string>();
        let cursor = byId.get(id);
        while (cursor && !seen.has(cursor.id)) {
          seen.add(cursor.id);
          names.unshift(cursor.name);
          cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
        }
        return names;
      };
      const canEdit = isHrAdmin(member.role);
      const all: Department[] = rows.map((row) => {
        const names = chain(row.id);
        return {
          id: row.id,
          name: row.name,
          path: names.join(" / "),
          depth: names.length - 1,
          code: row.code,
          parentId: row.parentId,
          parentName: row.parentId
            ? (byId.get(row.parentId)?.name ?? null)
            : null,
          managerEmployeeId: row.managerEmployeeId,
          managerName: row.managerEmployeeId
            ? (headName.get(row.managerEmployeeId) ?? null)
            : null,
          employeeCount:
            counts.find((entry) => entry.departmentId === row.id)?.value ?? 0,
          dimensionId: row.dimensionId,
          isActive: row.isActive,
          canEdit,
        };
      });
      const needle = data.search?.trim().toLowerCase();
      const visible = all
        .filter((department) =>
          data.status === HrStatusFilter.ACTIVE
            ? department.isActive
            : data.status === HrStatusFilter.ARCHIVED
              ? !department.isActive
              : true,
        )
        .filter(
          (department) =>
            !needle ||
            department.path.toLowerCase().includes(needle) ||
            (department.code?.toLowerCase().includes(needle) ?? false),
        )
        .toSorted((a, b) =>
          a.path.localeCompare(b.path, undefined, { sensitivity: "base" }),
        );
      const pagination = documentPage(visible.length, data.page, data.pageSize);
      const start = (pagination.currentPage - 1) * data.pageSize;
      return success({
        total: visible.length,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: canEdit,
        departments: visible.slice(start, start + data.pageSize),
      });
    } catch (error) {
      logger.error("Failed to list departments", parseError(error));
      return hrServerError(locale);
    }
  }
}

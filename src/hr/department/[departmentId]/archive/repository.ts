/**
 * Department Archive Repository
 * Refused while active employees or active sub-departments remain in it.
 */

import "server-only";

import { and, count, eq } from "drizzle-orm";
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

import { hrDepartments, hrEmployees } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { hrServerError, loadDepartment } from "../../../shared/access";
import { departmentSummaryColumns } from "../../shared/write";
import type { DepartmentArchiveResponseOutput } from "./definition";

export class DepartmentArchiveRepository {
  static async archiveDepartment(
    departmentId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DepartmentArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        const access = await loadDepartment(
          departmentId,
          userId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
          tx,
        );
        if (!access.success) {
          return access;
        }
        const department = access.data.row;
        const [employees] = await tx
          .select({ value: count() })
          .from(hrEmployees)
          .where(
            and(
              eq(hrEmployees.departmentId, department.id),
              eq(hrEmployees.isActive, true),
            ),
          );
        const [children] = await tx
          .select({ value: count() })
          .from(hrDepartments)
          .where(
            and(
              eq(hrDepartments.parentId, department.id),
              eq(hrDepartments.isActive, true),
            ),
          );
        const employeeCount = employees?.value ?? 0;
        const childCount = children?.value ?? 0;
        if (employeeCount > 0 || childCount > 0) {
          return fail({
            message: t("errors.departmentInUse", {
              name: department.name,
              employees: String(employeeCount),
              children: String(childCount),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [updated] = await tx
          .update(hrDepartments)
          .set({ isActive: false, updatedAt: new Date() })
          .where(eq(hrDepartments.id, department.id))
          .returning(departmentSummaryColumns);
        if (!updated) {
          return hrServerError(locale);
        }
        logger.info("Department archived", { departmentId });
        return success({ department: updated });
      });
    } catch (error) {
      logger.error("Failed to archive department", parseError(error));
      return hrServerError(locale);
    }
  }
}

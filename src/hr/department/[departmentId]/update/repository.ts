/**
 * Department Update Repository
 * OWNER/ADMIN change departments; moving one under its own sub-department is
 * refused.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { hrDepartments } from "../../../db";
import {
  cleanOptional,
  hrServerError,
  loadDepartment,
} from "../../../shared/access";
import {
  departmentSummaryColumns,
  ensureDepartmentDimension,
  validateDepartmentLinks,
} from "../../shared/write";
import type {
  DepartmentUpdateRequestOutput,
  DepartmentUpdateResponseOutput,
} from "./definition";

export class DepartmentUpdateRepository {
  static async updateDepartment(
    departmentId: string,
    data: DepartmentUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DepartmentUpdateResponseOutput>> {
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
        const code = cleanOptional(data.code);
        const valid = await validateDepartmentLinks(
          tx,
          department.companyId,
          department.id,
          {
            code,
            parentId: data.parentId,
            managerEmployeeId: data.managerEmployeeId,
          },
          locale,
        );
        if (!valid.success) {
          return valid;
        }
        const name = data.name?.trim() || department.name;
        const dimensionId =
          data.createDimension && !department.dimensionId
            ? await ensureDepartmentDimension(
                tx,
                department.companyId,
                name,
                code === undefined ? department.code : code,
                userId,
              )
            : undefined;
        const [updated] = await tx
          .update(hrDepartments)
          .set({
            name,
            code,
            parentId: data.parentId,
            managerEmployeeId: data.managerEmployeeId,
            dimensionId,
            updatedAt: new Date(),
          })
          .where(eq(hrDepartments.id, department.id))
          .returning(departmentSummaryColumns);
        if (!updated) {
          return hrServerError(locale);
        }
        logger.info("Department updated", { departmentId });
        return success({ department: updated });
      });
    } catch (error) {
      logger.error("Failed to update department", parseError(error));
      return hrServerError(locale);
    }
  }
}

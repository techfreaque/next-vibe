/**
 * Department Create Repository
 * OWNER/ADMIN add departments.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { hrDepartments } from "../../db";
import { clean, hrServerError, requireHrMember } from "../../shared/access";
import {
  departmentSummaryColumns,
  ensureDepartmentDimension,
  validateDepartmentLinks,
} from "../shared/write";
import type {
  DepartmentCreateRequestOutput,
  DepartmentCreateResponseOutput,
} from "./definition";

export class DepartmentCreateRepository {
  static async createDepartment(
    data: DepartmentCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DepartmentCreateResponseOutput>> {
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
        const code = clean(data.code);
        const valid = await validateDepartmentLinks(
          tx,
          data.companyId,
          null,
          { ...data, code },
          locale,
        );
        if (!valid.success) {
          return valid;
        }
        const name = data.name.trim();
        const dimensionId = data.createDimension
          ? await ensureDepartmentDimension(
              tx,
              data.companyId,
              name,
              code,
              userId,
            )
          : null;
        const [created] = await tx
          .insert(hrDepartments)
          .values({
            companyId: data.companyId,
            name,
            code,
            parentId: data.parentId ?? null,
            managerEmployeeId: data.managerEmployeeId ?? null,
            dimensionId,
          })
          .returning(departmentSummaryColumns);
        if (!created) {
          return hrServerError(locale);
        }
        logger.info("Department created", { departmentId: created.id });
        return success({ department: created });
      });
    } catch (error) {
      logger.error("Failed to create department", parseError(error));
      return hrServerError(locale);
    }
  }
}

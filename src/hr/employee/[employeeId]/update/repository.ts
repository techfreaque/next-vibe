/**
 * Employee Update Repository
 * OWNER/ADMIN change employees with the same rules as create.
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

import { hrEmployees } from "../../../db";
import {
  hrServerError,
  loadEmployee,
  lockEmployee,
} from "../../../shared/access";
import { prepareEmployeeValues } from "../../shared/write";
import type {
  EmployeeUpdateRequestOutput,
  EmployeeUpdateResponseOutput,
} from "./definition";

export class EmployeeUpdateRepository {
  static async updateEmployee(
    employeeId: string,
    data: EmployeeUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmployeeUpdateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadEmployee(
          employeeId,
          userId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
          tx,
        );
        if (!access.success) {
          return access;
        }
        const employee = await lockEmployee(tx, access.data.row.id);
        if (!employee) {
          return hrServerError(locale);
        }
        const prepared = await prepareEmployeeValues(
          tx,
          employee.companyId,
          employee.id,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const [updated] = await tx
          .update(hrEmployees)
          .set({ ...prepared.data, updatedAt: new Date() })
          .where(eq(hrEmployees.id, employee.id))
          .returning({
            id: hrEmployees.id,
            companyId: hrEmployees.companyId,
            name: hrEmployees.name,
            jobTitle: hrEmployees.jobTitle,
            isActive: hrEmployees.isActive,
          });
        if (!updated) {
          return hrServerError(locale);
        }
        logger.info("Employee updated", { employeeId });
        return success({ employee: updated });
      });
    } catch (error) {
      logger.error("Failed to update employee", parseError(error));
      return hrServerError(locale);
    }
  }
}

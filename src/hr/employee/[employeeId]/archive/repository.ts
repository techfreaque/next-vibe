/**
 * Employee Archive Repository
 * Sets the employee inactive with an end date. A manager of active employees
 * stays until those employees have a new manager.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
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

import { hrEmployees } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { hrServerError, loadEmployee } from "../../../shared/access";
import { isoDay } from "../../../shared/definition-shared";
import { todayIso } from "../../../shared/time-off";
import type {
  EmployeeArchiveRequestOutput,
  EmployeeArchiveResponseOutput,
} from "./definition";

export class EmployeeArchiveRepository {
  static async archiveEmployee(
    employeeId: string,
    data: EmployeeArchiveRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmployeeArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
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
        const employee = access.data.row;
        const reports = await tx
          .select({ name: hrEmployees.name })
          .from(hrEmployees)
          .where(
            and(
              eq(hrEmployees.managerId, employee.id),
              eq(hrEmployees.isActive, true),
            ),
          )
          .orderBy(asc(hrEmployees.name));
        if (reports.length > 0) {
          return fail({
            message: t("errors.managesOthers", {
              name: employee.name,
              names: reports.map((report) => report.name).join(", "),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [updated] = await tx
          .update(hrEmployees)
          .set({
            isActive: false,
            endDate: data.endDate
              ? isoDay(data.endDate)
              : (employee.endDate ?? todayIso()),
            updatedAt: new Date(),
          })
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
        logger.info("Employee archived", { employeeId });
        return success({ employee: updated });
      });
    } catch (error) {
      logger.error("Failed to archive employee", parseError(error));
      return hrServerError(locale);
    }
  }
}

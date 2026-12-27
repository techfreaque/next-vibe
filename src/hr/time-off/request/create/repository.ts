/**
 * Time Off Request Create Repository
 * Employees request for themselves (members linked to the employee);
 * OWNER/ADMIN request for anyone. Overlaps and over-balance requests are
 * refused up front.
 */

import "server-only";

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

import { hrTimeOffRequests } from "../../../db";
import { TimeOffRequestStatus, TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  clean,
  hrInvalid,
  hrServerError,
  isHrAdmin,
  loadEmployee,
  lockEmployee,
  requireHrMember,
} from "../../../shared/access";
import { isoDay } from "../../../shared/definition-shared";
import { roundAmount } from "../../../shared/time-off";
import { countWorkingDays } from "../../../shared/work-calendar";
import { checkRequestFits, loadRequestSummary, loadType } from "../rules";
import type {
  TimeOffRequestCreateRequestOutput,
  TimeOffRequestCreateResponseOutput,
} from "./definition";

export class TimeOffRequestCreateRepository {
  static async createRequest(
    data: TimeOffRequestCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffRequestCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const startDate = isoDay(data.startDate);
    const endDate = isoDay(data.endDate ?? data.startDate);
    try {
      const access = await loadEmployee(
        data.employeeId,
        userId,
        null,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { row: employee, member } = access.data;
      if (!isHrAdmin(member.role)) {
        if (employee.userId !== userId) {
          return fail({
            message: t("errors.notSelfService"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        // Self-service needs write access to the company (not a VIEWER).
        const writer = await requireHrMember(
          userId,
          employee.companyId,
          CompanyMemberRole.MEMBER,
          logger,
          locale,
        );
        if (!writer.success) {
          return writer;
        }
      }
      if (!employee.isActive) {
        return hrInvalid(t("errors.employeeInactive"));
      }
      const type = await loadType(db, data.typeId);
      if (!type || type.companyId !== employee.companyId) {
        return hrInvalid(t("errors.unknownType"));
      }
      if (!type.isActive) {
        return hrInvalid(t("errors.typeInactive"));
      }
      if (endDate < startDate) {
        return hrInvalid(t("errors.invalidDates"));
      }
      return await db.transaction(async (tx) => {
        const scheduledEmployee = await lockEmployee(tx, employee.id);
        if (!scheduledEmployee?.isActive) {
          return hrInvalid(t("errors.employeeInactive"));
        }
        let amount: number;
        if (type.unit === TimeOffUnit.HOURS) {
          if (!data.hours) {
            return hrInvalid(t("errors.hoursRequired"));
          }
          amount = roundAmount(data.hours);
        } else {
          amount = countWorkingDays(startDate, endDate, scheduledEmployee);
          if (amount === 0) {
            return hrInvalid(t("errors.noWorkingDays"));
          }
        }
        const fits = await checkRequestFits(
          tx,
          {
            employee: scheduledEmployee,
            type,
            startDate: startDate,
            endDate: endDate,
            amount,
            excludeRequestId: null,
          },
          locale,
        );
        if (!fits.success) {
          return fits;
        }
        const [created] = await tx
          .insert(hrTimeOffRequests)
          .values({
            companyId: employee.companyId,
            employeeId: employee.id,
            typeId: type.id,
            startDate: startDate,
            endDate: endDate,
            amount: String(amount),
            status: TimeOffRequestStatus.DRAFT,
            reason: clean(data.reason),
            createdByUserId: userId,
          })
          .returning({ id: hrTimeOffRequests.id });
        const summary = created
          ? await loadRequestSummary(tx, created.id, locale)
          : null;
        if (!summary) {
          return hrServerError(locale);
        }
        logger.info("Time off requested", {
          requestId: summary.id,
          employeeId: employee.id,
        });
        return success({ request: summary });
      });
    } catch (error) {
      logger.error("Failed to create time off request", parseError(error));
      return hrServerError(locale);
    }
  }
}

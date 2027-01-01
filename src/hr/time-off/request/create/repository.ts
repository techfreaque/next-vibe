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

import { hrTimeOffAllocations, hrTimeOffRequests } from "../../../db";
import { TimeOffRequestStatus, TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  canDecide,
  canRequestTimeOff,
  clean,
  hrForbidden,
  hrInvalid,
  hrServerError,
  isHrAdmin,
  loadEmployee,
  loadWorkplace,
  lockEmployee,
} from "../../../shared/access";
import { isoDay } from "../../../shared/definition-shared";
import { roundAmount } from "../../../shared/time-off";
import { countLeaveDays } from "../../../shared/work-calendar";
import {
  checkRequestFits,
  loadRequestSummary,
  loadType,
  statusOnSubmission,
} from "../shared/rules";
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
      if (!canRequestTimeOff(employee.userId, member)) {
        return employee.userId === userId
          ? hrForbidden(locale)
          : fail({
              message: t("errors.notSelfService"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
      }
      if (
        (data.maximumNewAllowance ?? 0) > 0 &&
        (!data.recordNow || !isHrAdmin(member.role))
      ) {
        return hrForbidden(locale);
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
          amount = countLeaveDays(
            startDate,
            endDate,
            scheduledEmployee,
            await loadWorkplace(tx, scheduledEmployee),
          ).days;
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
            maximumNewAllowance: data.maximumNewAllowance,
          },
          locale,
        );
        if (!fits.success) {
          return fits;
        }
        const explicitApproval =
          data.recordNow === true &&
          type.requiresApproval &&
          (await canDecide(tx, scheduledEmployee, member)) === "allowed";
        const status = data.recordNow
          ? statusOnSubmission(type.requiresApproval && !explicitApproval)
          : TimeOffRequestStatus.DRAFT;
        const [created] = await tx
          .insert(hrTimeOffRequests)
          .values({
            companyId: employee.companyId,
            employeeId: employee.id,
            typeId: type.id,
            startDate: startDate,
            endDate: endDate,
            amount: String(amount),
            status,
            approverUserId: explicitApproval ? userId : null,
            decidedAt:
              status === TimeOffRequestStatus.APPROVED ? new Date() : null,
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
        if (fits.data > 0) {
          await tx.insert(hrTimeOffAllocations).values({
            companyId: employee.companyId,
            employeeId: employee.id,
            typeId: type.id,
            year: Number(startDate.slice(0, 4)),
            amount: String(fits.data),
            createdByUserId: userId,
          });
        }
        logger.info("Time off requested", {
          requestId: summary.id,
          employeeId: employee.id,
        });
        return success({
          request: summary,
          addedAllowance: fits.data > 0 ? fits.data : undefined,
        });
      });
    } catch (error) {
      logger.error("Failed to create time off request", parseError(error));
      return hrServerError(locale);
    }
  }
}

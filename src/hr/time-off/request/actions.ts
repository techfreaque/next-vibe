/**
 * Status changes of a time off request:
 *   DRAFT -> SUBMITTED (or APPROVED when the type needs no approval)
 *   SUBMITTED -> APPROVED | REFUSED (manager or OWNER/ADMIN, never oneself)
 *   DRAFT | SUBMITTED | APPROVED -> CANCELLED (the employee or OWNER/ADMIN)
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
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

import {
  hrEmployees,
  type HrTimeOffRequest,
  hrTimeOffRequests,
} from "../../db";
import { TimeOffRequestStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  canDecide,
  clean,
  hrServerError,
  isHrAdmin,
  loadTimeOffRequest,
  requireHrMember,
} from "../../shared/access";
import {
  checkRequestFits,
  loadRequestSummary,
  loadType,
  lockEmployee,
  type TimeOffRequestSummary,
} from "./rules";

type Action = "submit" | "approve" | "refuse" | "cancel";

const FROM: Record<Action, readonly HrTimeOffRequest["status"][]> = {
  submit: [TimeOffRequestStatus.DRAFT],
  approve: [TimeOffRequestStatus.SUBMITTED],
  refuse: [TimeOffRequestStatus.SUBMITTED],
  cancel: [
    TimeOffRequestStatus.DRAFT,
    TimeOffRequestStatus.SUBMITTED,
    TimeOffRequestStatus.APPROVED,
  ],
};

function forbidden(message: TranslatedKeyType): ResponseType<never> {
  return fail({ message, errorType: ErrorResponseTypes.FORBIDDEN });
}

export async function changeRequestStatus(
  action: Action,
  requestId: string,
  decisionNote: string | undefined,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<{ request: TimeOffRequestSummary }>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    return await db.transaction(async (tx) => {
      const access = await loadTimeOffRequest(
        requestId,
        userId,
        logger,
        locale,
        tx,
      );
      if (!access.success) {
        return access;
      }
      const { member } = access.data;
      await lockEmployee(tx, access.data.row.employeeId);
      // Re-read under the employee lock: the status may just have changed.
      const [request] = await tx
        .select()
        .from(hrTimeOffRequests)
        .where(eq(hrTimeOffRequests.id, requestId))
        .limit(1);
      const [employee] = request
        ? await tx
            .select()
            .from(hrEmployees)
            .where(eq(hrEmployees.id, request.employeeId))
            .limit(1)
        : [];
      if (!request || !employee) {
        return hrServerError(locale);
      }
      const own = employee.userId === userId;

      if (action === "submit" || action === "cancel") {
        if (!own && !isHrAdmin(member.role)) {
          return forbidden(t("errors.notSelfService"));
        }
        const writer = await requireHrMember(
          userId,
          request.companyId,
          isHrAdmin(member.role) ? null : CompanyMemberRole.MEMBER,
          logger,
          locale,
          tx,
        );
        if (!writer.success) {
          return writer;
        }
      } else {
        const decision = await canDecide(tx, employee, member);
        if (decision === "self") {
          return forbidden(t("errors.selfApproval"));
        }
        // A VIEWER manager may read the request but never decide it.
        if (decision === "denied" || member.role === CompanyMemberRole.VIEWER) {
          return forbidden(t("errors.notApprover"));
        }
      }

      if (!FROM[action].includes(request.status)) {
        return fail({
          message: t("errors.wrongStatus", { status: t(request.status) }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const now = new Date();
      let next: HrTimeOffRequest["status"];
      let decided = false;
      if (action === "submit") {
        const type = await loadType(tx, request.typeId);
        if (!type) {
          return hrServerError(locale);
        }
        const fits = await checkRequestFits(
          tx,
          {
            employee,
            type,
            startDate: request.startDate,
            endDate: request.endDate,
            amount: Number(request.amount),
            excludeRequestId: request.id,
          },
          locale,
        );
        if (!fits.success) {
          return fits;
        }
        next = type.requiresApproval
          ? TimeOffRequestStatus.SUBMITTED
          : TimeOffRequestStatus.APPROVED;
        decided = !type.requiresApproval;
      } else if (action === "approve") {
        // The balance may have changed since submit (a corrective allocation,
        // another approval): approval checks again that the leave still fits.
        const type = await loadType(tx, request.typeId);
        if (!type) {
          return hrServerError(locale);
        }
        const fits = await checkRequestFits(
          tx,
          {
            employee,
            type,
            startDate: request.startDate,
            endDate: request.endDate,
            amount: Number(request.amount),
            excludeRequestId: request.id,
          },
          locale,
        );
        if (!fits.success) {
          return fits;
        }
        next = TimeOffRequestStatus.APPROVED;
        decided = true;
      } else if (action === "refuse") {
        next = TimeOffRequestStatus.REFUSED;
        decided = true;
      } else {
        next = TimeOffRequestStatus.CANCELLED;
      }

      await tx
        .update(hrTimeOffRequests)
        .set({
          status: next,
          ...(decided
            ? {
                approverUserId: action === "submit" ? null : userId,
                decidedAt: now,
                decisionNote: clean(decisionNote),
              }
            : {}),
          updatedAt: now,
        })
        .where(eq(hrTimeOffRequests.id, request.id));
      const summary = await loadRequestSummary(tx, request.id, locale);
      if (!summary) {
        return hrServerError(locale);
      }
      logger.info("Time off request status changed", {
        requestId,
        action,
        status: next,
      });
      return success({ request: summary });
    });
  } catch (error) {
    logger.error("Failed to change time off request", parseError(error));
    return hrServerError(locale);
  }
}

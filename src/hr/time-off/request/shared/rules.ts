/**
 * Time off request rules shared by create and the status actions: no
 * overlapping requests, never more than the remaining balance, and the
 * summary every action returns.
 */

import "server-only";

import { and, eq, gte, inArray, lte, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import {
  type HrEmployee,
  hrEmployees,
  type HrTimeOffRequest,
  hrTimeOffRequests,
  type HrTimeOffType,
  hrTimeOffTypes,
} from "../../../db";
import { TimeOffRequestStatus, TimeOffUnit } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import type { HrReader } from "../../../shared/access";
import { formatAmount } from "../../../shared/format";
import {
  computeBalances,
  roundAmount,
  timeOffTypeName,
  yearOf,
} from "../../../shared/time-off";

export function statusOnSubmission(
  requiresApproval: boolean,
): HrTimeOffRequest["status"] {
  return requiresApproval
    ? TimeOffRequestStatus.SUBMITTED
    : TimeOffRequestStatus.APPROVED;
}

/** Requests that still hold the days: everything but refused and cancelled. */
const HOLDING = [
  TimeOffRequestStatus.DRAFT,
  TimeOffRequestStatus.SUBMITTED,
  TimeOffRequestStatus.APPROVED,
];

export async function checkRequestFits(
  reader: HrReader,
  input: {
    employee: Pick<HrEmployee, "id" | "companyId" | "name" | "isActive">;
    type: HrTimeOffType;
    startDate: string;
    endDate: string;
    amount: number;
    excludeRequestId: string | null;
    maximumNewAllowance?: number;
  },
  locale: CountryLanguage,
): Promise<ResponseType<number>> {
  const { t } = scopedTranslation.scopedT(locale);
  // Drafts of an archived employee or type stay drafts (submit and approve
  // re-run this check).
  if (!input.employee.isActive) {
    return fail({
      message: t("errors.employeeInactive"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (!input.type.isActive) {
    return fail({
      message: t("errors.typeInactive"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  // Hours must fit into the requested days (24 per calendar day).
  if (input.type.unit === TimeOffUnit.HOURS) {
    const days =
      Math.round(
        (Date.parse(`${input.endDate}T00:00:00.000Z`) -
          Date.parse(`${input.startDate}T00:00:00.000Z`)) /
          86_400_000,
      ) + 1;
    if (input.amount > days * 24) {
      return fail({
        message: t("errors.hoursExceedSpan", {
          hours: String(input.amount),
          days: String(days),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }
  // Balances are per calendar year: one request can only draw on one year.
  if (
    input.type.requiresAllocation &&
    yearOf(input.startDate) !== yearOf(input.endDate)
  ) {
    return fail({
      message: t("errors.crossYear", {
        year: String(yearOf(input.startDate)),
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const [overlap] = await reader
    .select({
      startDate: hrTimeOffRequests.startDate,
      endDate: hrTimeOffRequests.endDate,
    })
    .from(hrTimeOffRequests)
    .where(
      and(
        eq(hrTimeOffRequests.employeeId, input.employee.id),
        inArray(hrTimeOffRequests.status, HOLDING),
        lte(hrTimeOffRequests.startDate, input.endDate),
        gte(hrTimeOffRequests.endDate, input.startDate),
        input.excludeRequestId
          ? ne(hrTimeOffRequests.id, input.excludeRequestId)
          : undefined,
      ),
    )
    .limit(1);
  if (overlap) {
    return fail({
      message: t("errors.overlap", {
        name: input.employee.name,
        start: formatDocDate(overlap.startDate, locale),
        end: formatDocDate(overlap.endDate, locale),
      }),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (input.type.requiresAllocation) {
    const year = yearOf(input.startDate);
    const [balance] = (
      await computeBalances(
        reader,
        input.employee.companyId,
        [input.employee.id],
        year,
        locale,
      )
    ).filter((row) => row.typeId === input.type.id);
    // The request itself counts once it is submitted; take it out again.
    const [self] = input.excludeRequestId
      ? await reader
          .select({
            amount: hrTimeOffRequests.amount,
            status: hrTimeOffRequests.status,
          })
          .from(hrTimeOffRequests)
          .where(eq(hrTimeOffRequests.id, input.excludeRequestId))
          .limit(1)
      : [];
    const alreadyCounted =
      self &&
      (self.status === TimeOffRequestStatus.SUBMITTED ||
        self.status === TimeOffRequestStatus.APPROVED)
        ? Number(self.amount)
        : 0;
    const remaining = roundAmount((balance?.remaining ?? 0) + alreadyCounted);
    const shortfall = roundAmount(input.amount - remaining);
    if (shortfall > 0) {
      if (shortfall <= (input.maximumNewAllowance ?? 0)) {
        return success(shortfall);
      }
      return fail({
        message:
          !balance?.allowanceEntered && remaining === 0
            ? t("balance.why.noAllowance", { year: String(year) })
            : t("errors.overBalance", {
                remaining: formatAmount(remaining, input.type.unit, locale),
                type: timeOffTypeName(input.type.name, locale),
                year: String(year),
                amount: formatAmount(input.amount, input.type.unit, locale),
              }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
  }
  return success(0);
}

export interface TimeOffRequestSummary {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  typeName: string;
  unit: HrTimeOffType["unit"];
  startDate: string;
  endDate: string;
  amount: number;
  status: HrTimeOffRequest["status"];
  decisionNote: string | null;
}

export async function loadRequestSummary(
  reader: HrReader,
  requestId: string,
  locale: CountryLanguage,
): Promise<TimeOffRequestSummary | null> {
  const [row] = await reader
    .select({
      id: hrTimeOffRequests.id,
      companyId: hrTimeOffRequests.companyId,
      employeeId: hrTimeOffRequests.employeeId,
      employeeName: hrEmployees.name,
      typeName: hrTimeOffTypes.name,
      unit: hrTimeOffTypes.unit,
      startDate: hrTimeOffRequests.startDate,
      endDate: hrTimeOffRequests.endDate,
      amount: hrTimeOffRequests.amount,
      status: hrTimeOffRequests.status,
      decisionNote: hrTimeOffRequests.decisionNote,
    })
    .from(hrTimeOffRequests)
    .innerJoin(hrEmployees, eq(hrEmployees.id, hrTimeOffRequests.employeeId))
    .innerJoin(hrTimeOffTypes, eq(hrTimeOffTypes.id, hrTimeOffRequests.typeId))
    .where(eq(hrTimeOffRequests.id, requestId))
    .limit(1);
  if (!row) {
    return null;
  }
  return {
    ...row,
    typeName: timeOffTypeName(row.typeName, locale),
    amount: roundAmount(Number(row.amount)),
  };
}

export async function loadType(
  reader: HrReader,
  typeId: string,
): Promise<HrTimeOffType | undefined> {
  const [type] = await reader
    .select()
    .from(hrTimeOffTypes)
    .where(eq(hrTimeOffTypes.id, typeId))
    .limit(1);
  return type;
}

/**
 * Time off rules shared by types, requests, balances and the employee record:
 * working-day counting, the default types, display names and balances.
 */

import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { db } from "next-vibe/database";

import {
  hrTimeOffAllocations,
  hrTimeOffRequests,
  type HrTimeOffType,
  hrTimeOffTypes,
} from "../db";
import { TimeOffRequestStatus, TimeOffUnit } from "../enum";
import { scopedTranslation } from "../i18n";
import type { HrReader } from "./access";

type HrWriter = Pick<typeof db, "select" | "insert">;

/** Stable codes of the types every company starts with, and their labels. */
export const DEFAULT_TIME_OFF_TYPES = [
  {
    code: "PAID_LEAVE",
    name: "defaultTypes.paidLeave",
    isPaid: true,
    requiresAllocation: true,
    sortOrder: 10,
  },
  {
    code: "SICK_LEAVE",
    name: "defaultTypes.sickLeave",
    isPaid: true,
    requiresAllocation: false,
    sortOrder: 20,
  },
  {
    code: "UNPAID_LEAVE",
    name: "defaultTypes.unpaidLeave",
    isPaid: false,
    requiresAllocation: false,
    sortOrder: 30,
  },
] as const;

/**
 * A default type keeps its translation key as name until someone renames it;
 * show it in the viewer's language. Typed names stay as typed.
 */
export function timeOffTypeName(name: string, locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  const preset = DEFAULT_TIME_OFF_TYPES.find((type) => type.name === name);
  return preset ? t(preset.name) : name;
}

/** Create the default types once, on the first look at a company without any. */
export async function ensureDefaultTimeOffTypes(
  writer: HrWriter,
  companyId: string,
): Promise<void> {
  const [existing] = await writer
    .select({ id: hrTimeOffTypes.id })
    .from(hrTimeOffTypes)
    .where(eq(hrTimeOffTypes.companyId, companyId))
    .limit(1);
  if (existing) {
    return;
  }
  await writer
    .insert(hrTimeOffTypes)
    .values(
      DEFAULT_TIME_OFF_TYPES.map((type) => ({
        companyId,
        code: type.code,
        name: type.name,
        unit: TimeOffUnit.DAYS,
        isPaid: type.isPaid,
        requiresApproval: true,
        requiresAllocation: type.requiresAllocation,
        sortOrder: type.sortOrder,
      })),
    )
    .onConflictDoNothing();
}

const DAY_MS = 86_400_000;

/** Monday to Friday between two "YYYY-MM-DD" days, both included. Public holidays are not known. */
export function countWorkingDays(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0;
  }
  let days = 0;
  for (let time = start; time <= end; time += DAY_MS) {
    const weekday = new Date(time).getUTCDay();
    if (weekday !== 0 && weekday !== 6) {
      days += 1;
    }
  }
  return days;
}

export function yearOf(isoDate: string): number {
  return Number(isoDate.slice(0, 4));
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Round to the 2 decimals the numeric columns keep. */
export function roundAmount(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface TimeOffBalance {
  employeeId: string;
  typeId: string;
  typeName: string;
  unit: HrTimeOffType["unit"];
  requiresAllocation: boolean;
  allocated: number;
  taken: number;
  pending: number;
  /** null = no allocation needed (unlimited). */
  remaining: number | null;
}

function sumFor(
  rows: readonly { employeeId: string; typeId: string; total: string }[],
  employeeId: string,
  typeId: string,
): number {
  return rows
    .filter((row) => row.employeeId === employeeId && row.typeId === typeId)
    .reduce((total, row) => total + Number(row.total), 0);
}

/**
 * Balances per employee and active type for one calendar year.
 * Requests count in the year they start. remaining = allocated - approved - submitted.
 */
export async function computeBalances(
  reader: HrReader,
  companyId: string,
  employeeIds: readonly string[],
  year: number,
  locale: CountryLanguage,
): Promise<TimeOffBalance[]> {
  if (employeeIds.length === 0) {
    return [];
  }
  const types = await reader
    .select()
    .from(hrTimeOffTypes)
    .where(
      and(
        eq(hrTimeOffTypes.companyId, companyId),
        eq(hrTimeOffTypes.isActive, true),
      ),
    )
    .orderBy(asc(hrTimeOffTypes.sortOrder), asc(hrTimeOffTypes.name));
  const allocations = await reader
    .select({
      employeeId: hrTimeOffAllocations.employeeId,
      typeId: hrTimeOffAllocations.typeId,
      total: sql<string>`coalesce(sum(${hrTimeOffAllocations.amount}), 0)`,
    })
    .from(hrTimeOffAllocations)
    .where(
      and(
        eq(hrTimeOffAllocations.companyId, companyId),
        eq(hrTimeOffAllocations.year, year),
        inArray(hrTimeOffAllocations.employeeId, [...employeeIds]),
      ),
    )
    .groupBy(hrTimeOffAllocations.employeeId, hrTimeOffAllocations.typeId);
  const usage = await reader
    .select({
      employeeId: hrTimeOffRequests.employeeId,
      typeId: hrTimeOffRequests.typeId,
      status: hrTimeOffRequests.status,
      total: sql<string>`coalesce(sum(${hrTimeOffRequests.amount}), 0)`,
    })
    .from(hrTimeOffRequests)
    .where(
      and(
        eq(hrTimeOffRequests.companyId, companyId),
        inArray(hrTimeOffRequests.employeeId, [...employeeIds]),
        inArray(hrTimeOffRequests.status, [
          TimeOffRequestStatus.APPROVED,
          TimeOffRequestStatus.SUBMITTED,
        ]),
        sql`extract(year from ${hrTimeOffRequests.startDate}) = ${year}`,
      ),
    )
    .groupBy(
      hrTimeOffRequests.employeeId,
      hrTimeOffRequests.typeId,
      hrTimeOffRequests.status,
    );

  const balances: TimeOffBalance[] = [];
  for (const employeeId of employeeIds) {
    for (const type of types) {
      const allocated = roundAmount(sumFor(allocations, employeeId, type.id));
      const taken = roundAmount(
        sumFor(
          usage.filter((row) => row.status === TimeOffRequestStatus.APPROVED),
          employeeId,
          type.id,
        ),
      );
      const pending = roundAmount(
        sumFor(
          usage.filter((row) => row.status === TimeOffRequestStatus.SUBMITTED),
          employeeId,
          type.id,
        ),
      );
      balances.push({
        employeeId,
        typeId: type.id,
        typeName: timeOffTypeName(type.name, locale),
        unit: type.unit,
        requiresAllocation: type.requiresAllocation,
        allocated,
        taken,
        pending,
        remaining: type.requiresAllocation
          ? roundAmount(allocated - taken - pending)
          : null,
      });
    }
  }
  return balances;
}

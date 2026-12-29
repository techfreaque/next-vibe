/**
 * Employee write rules shared by create and update: same-company department
 * and manager, no reporting cycles, one employee per login and per number.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import {
  activeCompanyOperationsMembership,
  type CompanyMember,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import {
  isValidIban,
  normalizeIban,
} from "@/payment/bill/payment-batch/sepa-pain001";

import { hrDepartments, hrEmployees } from "../../db";
import type { EmploymentTypeDB, WorkWeekdayCode } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  clean,
  hrConflict,
  hrInvalid,
  type HrReader,
  linkedEmployeeIds,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";

/**
 * A company administrator recording their own work needs a personnel record.
 * Keep the existing record, including its active status, when two writes race.
 */
export async function ensureAdministratorEmployee(
  writer: Pick<typeof db, "select" | "insert">,
  member: CompanyMember,
): Promise<string | null> {
  if (
    member.role !== CompanyMemberRole.OWNER &&
    member.role !== CompanyMemberRole.ADMIN
  ) {
    return null;
  }
  const [user] = await writer
    .select({ name: users.publicName })
    .from(users)
    .where(eq(users.id, member.userId))
    .limit(1);
  if (!user?.name.trim()) {
    return null;
  }
  const [inserted] = await writer
    .insert(hrEmployees)
    .values({
      companyId: member.companyId,
      userId: member.userId,
      name: user.name,
    })
    .onConflictDoNothing({
      target: [hrEmployees.companyId, hrEmployees.userId],
    })
    .returning({ id: hrEmployees.id });
  if (inserted) {
    return inserted.id;
  }
  const [existing] = await linkedEmployeeIds(
    writer,
    member.companyId,
    member.userId,
  );
  return existing ?? null;
}

export interface EmployeeInput {
  name?: string;
  employeeNumber?: string;
  jobTitle?: string;
  workEmail?: string;
  workPhone?: string;
  departmentId?: string | null;
  managerId?: string | null;
  employmentType?: (typeof EmploymentTypeDB)[number];
  weeklyHours?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
  country?: string;
  workWeek?: WorkWeekdayCode[];
  extraWorkDays?: string[];
  daysOff?: string[];
  loginEmail?: string;
  iban?: string;
  hourlyCost?: number | null;
  notes?: string;
}

export interface EmployeeValues {
  name?: string;
  employeeNumber?: string | null;
  jobTitle?: string | null;
  workEmail?: string | null;
  workPhone?: string | null;
  departmentId?: string | null;
  managerId?: string | null;
  employmentType?: (typeof EmploymentTypeDB)[number];
  weeklyHours?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  country?: string | null;
  workWeek?: WorkWeekdayCode[];
  extraWorkDays?: string[];
  daysOff?: string[];
  userId?: string | null;
  iban?: string | null;
  hourlyCost?: string | null;
  notes?: string | null;
}

function optionalText(value: string | undefined): string | null | undefined {
  return value === undefined ? undefined : clean(value);
}

function optionalNumber(
  value: number | null | undefined,
): string | null | undefined {
  return value === undefined
    ? undefined
    : value === null
      ? null
      : String(value);
}

/**
 * Validate the input against the company and turn it into column values.
 * `selfId` is the employee being updated (null on create).
 */
export async function prepareEmployeeValues(
  reader: HrReader,
  companyId: string,
  selfId: string | null,
  input: EmployeeInput,
  locale: CountryLanguage,
): Promise<ResponseType<EmployeeValues>> {
  const { t } = scopedTranslation.scopedT(locale);

  const values: EmployeeValues = {
    name: input.name === undefined ? undefined : input.name.trim(),
    employeeNumber: optionalText(input.employeeNumber),
    jobTitle: optionalText(input.jobTitle),
    workEmail: optionalText(input.workEmail),
    workPhone: optionalText(input.workPhone),
    departmentId: input.departmentId,
    managerId: input.managerId,
    employmentType: input.employmentType,
    weeklyHours: optionalNumber(input.weeklyHours),
    startDate: input.startDate ? isoDay(input.startDate) : input.startDate,
    endDate: input.endDate ? isoDay(input.endDate) : input.endDate,
    country:
      input.country === undefined
        ? undefined
        : (clean(input.country)?.toUpperCase() ?? null),
    workWeek: input.workWeek && [...new Set(input.workWeek)],
    extraWorkDays:
      input.extraWorkDays && [...new Set(input.extraWorkDays)].toSorted(),
    daysOff: input.daysOff && [...new Set(input.daysOff)].toSorted(),
    hourlyCost: optionalNumber(input.hourlyCost),
    notes: optionalText(input.notes),
  };
  if (values.name === "") {
    return hrInvalid(t("errors.nameRequired"));
  }
  if (input.iban !== undefined) {
    const iban = clean(input.iban);
    if (iban && !isValidIban(iban)) {
      return hrInvalid(t("errors.invalidIban", { value: iban }));
    }
    values.iban = iban ? normalizeIban(iban) : null;
  }
  // On update a single date is checked against the stored other one.
  const [stored] = selfId
    ? await reader
        .select({
          extraWorkDays: hrEmployees.extraWorkDays,
          daysOff: hrEmployees.daysOff,
          startDate: hrEmployees.startDate,
          endDate: hrEmployees.endDate,
          departmentId: hrEmployees.departmentId,
          managerId: hrEmployees.managerId,
        })
        .from(hrEmployees)
        .where(
          and(eq(hrEmployees.id, selfId), eq(hrEmployees.companyId, companyId)),
        )
        .limit(1)
    : [];
  if (input.extraWorkDays !== undefined || input.daysOff !== undefined) {
    const daysOff = new Set(values.daysOff ?? stored?.daysOff);
    if (
      (values.extraWorkDays ?? stored?.extraWorkDays)?.some((day) =>
        daysOff.has(day),
      )
    ) {
      return hrInvalid(t("errors.workCalendarOverlap"));
    }
  }
  const startDate =
    values.startDate === undefined
      ? (stored?.startDate ?? null)
      : values.startDate;
  const endDate =
    values.endDate === undefined ? (stored?.endDate ?? null) : values.endDate;
  if (startDate && endDate && endDate < startDate) {
    return hrInvalid(t("errors.invalidDates"));
  }

  if (values.departmentId) {
    const [department] = await reader
      .select({ id: hrDepartments.id })
      .from(hrDepartments)
      .where(
        and(
          eq(hrDepartments.id, values.departmentId),
          eq(hrDepartments.companyId, companyId),
          // An archived department takes no new employees.
          values.departmentId === stored?.departmentId
            ? undefined
            : eq(hrDepartments.isActive, true),
        ),
      )
      .limit(1);
    if (!department) {
      return hrInvalid(t("errors.unknownDepartment"));
    }
  }

  if (values.managerId) {
    if (values.managerId === selfId) {
      return hrInvalid(t("errors.managerCycle"));
    }
    // Walk up from the new manager; meeting this employee means a cycle.
    let cursor: string | null = values.managerId;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      const [row] = await reader
        .select({
          id: hrEmployees.id,
          managerId: hrEmployees.managerId,
          isActive: hrEmployees.isActive,
        })
        .from(hrEmployees)
        .where(
          and(eq(hrEmployees.id, cursor), eq(hrEmployees.companyId, companyId)),
        )
        .limit(1);
      // A newly picked manager must be an active employee.
      if (
        !row ||
        (row.id === values.managerId &&
          values.managerId !== stored?.managerId &&
          !row.isActive)
      ) {
        return hrInvalid(t("errors.unknownManager"));
      }
      if (selfId && row.managerId === selfId) {
        return hrInvalid(t("errors.managerCycle"));
      }
      cursor = row.managerId;
    }
  }

  if (values.employeeNumber) {
    const [taken] = await reader
      .select({ name: hrEmployees.name })
      .from(hrEmployees)
      .where(
        and(
          eq(hrEmployees.companyId, companyId),
          eq(hrEmployees.employeeNumber, values.employeeNumber),
          selfId ? ne(hrEmployees.id, selfId) : undefined,
        ),
      )
      .limit(1);
    if (taken) {
      return hrConflict(
        t("errors.duplicateNumber", {
          number: values.employeeNumber,
          name: taken.name,
        }),
      );
    }
  }

  if (input.loginEmail !== undefined) {
    const email = clean(input.loginEmail)?.toLowerCase() ?? null;
    if (!email) {
      values.userId = null;
    } else {
      const [member] = await reader
        .select({ userId: companyMembers.userId })
        .from(companyMembers)
        .innerJoin(users, eq(users.id, companyMembers.userId))
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            activeCompanyOperationsMembership(),
            eq(users.email, email),
          ),
        )
        .limit(1);
      if (!member) {
        return hrInvalid(t("errors.notAMember", { email }));
      }
      const [linked] = await reader
        .select({ name: hrEmployees.name })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.companyId, companyId),
            eq(hrEmployees.userId, member.userId),
            selfId ? ne(hrEmployees.id, selfId) : undefined,
          ),
        )
        .limit(1);
      if (linked) {
        return hrConflict(t("errors.loginLinked", { name: linked.name }));
      }
      values.userId = member.userId;
    }
  }

  return success(values);
}

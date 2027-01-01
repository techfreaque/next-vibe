/**
 * Employee Record Repository
 * Every member reads the directory fields. Private fields stay null unless
 * the caller is OWNER, ADMIN or ACCOUNTANT. Balances show to the employee,
 * their manager and those roles.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrDepartments, hrEmployees } from "../../../db";
import { TimeOffUnit } from "../../../enum";
import {
  canReadTimeOff,
  canRequestTimeOff,
  canSeePrivate,
  hrServerError,
  isHrAdmin,
  loadEmployee,
  loadWorkplace,
} from "../../../shared/access";
import { explainBalance } from "../../../shared/balance-text";
import {
  computeBalances,
  ensureDefaultTimeOffTypes,
  roundAmount,
} from "../../../shared/time-off";
import type { EmployeeGetResponseOutput } from "./definition";

export class EmployeeGetRepository {
  static async getEmployee(
    employeeId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EmployeeGetResponseOutput>> {
    try {
      const access = await loadEmployee(
        employeeId,
        userId,
        null,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { row: employee, member } = access.data;
      const [department] = employee.departmentId
        ? await db
            .select({ name: hrDepartments.name })
            .from(hrDepartments)
            .where(eq(hrDepartments.id, employee.departmentId))
            .limit(1)
        : [];
      const [manager] = employee.managerId
        ? await db
            .select({ name: hrEmployees.name })
            .from(hrEmployees)
            .where(eq(hrEmployees.id, employee.managerId))
            .limit(1)
        : [];
      const canWrite = isHrAdmin(member.role);
      const isOwnProfile = employee.userId === userId;
      const [login] =
        employee.userId && (canWrite || isOwnProfile)
          ? await db
              .select({ email: users.email })
              .from(users)
              .where(eq(users.id, employee.userId))
              .limit(1)
          : [];
      const directReports = await db
        .select({
          id: hrEmployees.id,
          name: hrEmployees.name,
          jobTitle: hrEmployees.jobTitle,
        })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.managerId, employee.id),
            eq(hrEmployees.isActive, true),
          ),
        )
        .orderBy(asc(hrEmployees.name));

      const year = new Date().getUTCFullYear();
      const showTimeOff = await canReadTimeOff(db, employee, member);
      if (showTimeOff) {
        await ensureDefaultTimeOffTypes(db, employee.companyId);
      }
      const balances = showTimeOff
        ? await computeBalances(
            db,
            employee.companyId,
            [employee.id],
            year,
            locale,
          )
        : [];
      const privateVisible = canSeePrivate(member.role);

      return success({
        id: employee.id,
        companyId: employee.companyId,
        name: employee.name,
        employeeNumber: employee.employeeNumber,
        jobTitle: employee.jobTitle,
        workEmail: employee.workEmail,
        workPhone: employee.workPhone,
        departmentId: employee.departmentId,
        departmentName: department?.name ?? null,
        managerId: employee.managerId,
        managerName: manager?.name ?? null,
        employmentType: employee.employmentType,
        weeklyHours:
          employee.weeklyHours === null ? null : Number(employee.weeklyHours),
        startDate: employee.startDate,
        endDate: employee.endDate,
        country: employee.country,
        workWeek: employee.workWeek,
        extraWorkDays: employee.extraWorkDays,
        daysOff: employee.daysOff,
        loginEmail: login?.email ?? null,
        isActive: employee.isActive,
        canWrite,
        canRequestTimeOff:
          employee.isActive && canRequestTimeOff(employee.userId, member),
        canSeePrivate: privateVisible,
        iban: privateVisible ? employee.iban : null,
        hourlyCost:
          privateVisible && employee.hourlyCost !== null
            ? Number(employee.hourlyCost)
            : null,
        notes: canWrite ? employee.notes : null,
        directReports,
        year,
        daysTakenThisYear: showTimeOff
          ? roundAmount(
              balances
                .filter((balance) => balance.unit === TimeOffUnit.DAYS)
                .reduce((total, balance) => total + balance.taken, 0),
            )
          : null,
        balances: balances.map((balance) => ({
          employeeId: balance.employeeId,
          employeeName: employee.name,
          typeId: balance.typeId,
          typeName: balance.typeName,
          unit: balance.unit,
          allocated: balance.allocated,
          taken: balance.taken,
          pending: balance.pending,
          remaining: balance.remaining,
          carriedIn: balance.carriedIn,
          carriedOut: balance.carriedOut,
          lastYearLeft: balance.lastYearLeft,
          why: explainBalance(balance, year, locale),
        })),
        workplace: await loadWorkplace(db, employee),
      });
    } catch (error) {
      logger.error("Failed to read employee", parseError(error));
      return hrServerError(locale);
    }
  }
}

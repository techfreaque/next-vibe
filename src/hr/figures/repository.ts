/**
 * Reads the HR figures of one company as of today. Time off comes from the
 * request list itself, so nobody counts or names people they do not see there.
 */

import "server-only";

import { and, count, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  dateColumn,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrDepartments, hrEmployees } from "../db";
import { HR_EMPLOYEES_ALIAS } from "../employee/list/constants";
import { TimeOffRequestScope, TimeOffRequestStatus } from "../enum";
import { type HrT, scopedTranslation } from "../i18n";
import {
  canSeePrivate,
  directReportIds,
  hrServerError,
  isHrAdmin,
  linkedEmployeeIds,
  resolveHrCompany,
} from "../shared/access";
import { isoDay } from "../shared/definition-shared";
import { HR_TIME_OFF_ALIAS } from "../time-off/request/list/constants";
import { TimeOffRequestListRepository } from "../time-off/request/list/repository";
import { HR_TIME_OFF_TEAM_ALIAS } from "../time-off/team/constants";
import type {
  HrFiguresRequestOutput,
  HrFiguresResponseOutput,
} from "./definition";

/** The most requests one page of the time off list returns. */
const ABSENCE_LIMIT = 200;

type Groups = NonNullable<HrFiguresResponseOutput["peopleByType"]>;

export class HrFiguresRepository {
  static async read(
    userId: string,
    data: HrFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<HrFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveHrCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({});
      }
      const { companyId, role } = access.data;
      const wants = (...names: (keyof HrFiguresResponseOutput)[]): boolean =>
        wantsFigure(data.figures, ...names);
      const wantsAbsence = wants("absentToday", "absentTodayList");
      const wantsRequests = wants("requestsToApprove");
      const reports =
        wantsAbsence || wantsRequests
          ? await directReportIds(db, companyId, userId)
          : [];
      const seesEveryone = canSeePrivate(role);
      const seesAbsence =
        wantsAbsence &&
        (seesEveryone ||
          reports.length > 0 ||
          (await linkedEmployeeIds(db, companyId, userId)).length > 0);
      const decides = wantsRequests && (isHrAdmin(role) || reports.length > 0);

      const today = new Date(`${isoDay(new Date())}T00:00:00.000Z`);
      const requests = {
        companyId,
        page: 1,
        pageSize: ABSENCE_LIMIT,
      };
      const absentFilter = {
        scope: TimeOffRequestScope.ALL,
        status: TimeOffRequestStatus.APPROVED,
      };
      const [peopleByDepartment, peopleByType, absent, toApprove] =
        await Promise.all([
          wants("peopleByDepartment")
            ? readDepartments(companyId, t)
            : undefined,
          wants("peopleByType") ? readTypes(companyId, t) : undefined,
          seesAbsence
            ? TimeOffRequestListRepository.listRequests(
                { ...requests, ...absentFilter, onDate: today },
                userId,
                logger,
                locale,
              )
            : undefined,
          decides
            ? TimeOffRequestListRepository.listRequests(
                {
                  ...requests,
                  scope: TimeOffRequestScope.TO_APPROVE,
                  pageSize: 1,
                },
                userId,
                logger,
                locale,
              )
            : undefined,
        ]);
      if (absent && !absent.success) {
        return absent;
      }
      if (toApprove && !toApprove.success) {
        return toApprove;
      }
      const absentLink: SenseLink = {
        tool: HR_TIME_OFF_TEAM_ALIAS,
        label: t("team.title"),
        data: { companyId, day: isoDay(today) },
      };
      const note = seesEveryone ? undefined : t("figures.ownTeamOnly");
      // Two half days of one person are one absent person.
      const people = [
        ...new Map(
          absent?.data.requests.map((row) => [row.employeeId, row]),
        ).values(),
      ];
      return success({
        peopleByDepartment,
        peopleByType,
        absentToday:
          absent && wants("absentToday")
            ? countFigure(people.length, { link: absentLink, note })
            : undefined,
        absentTodayList:
          absent && wants("absentTodayList")
            ? {
                kind: "records",
                columns: [
                  textColumn("name", t("response.employee")),
                  textColumn("department", t("response.department")),
                  dateColumn("until", t("fields.endDate.label")),
                ],
                rows: people.map((row) => ({
                  key: row.id,
                  cells: {
                    name: row.employeeName,
                    department: row.departmentName ?? null,
                    until: row.endDate,
                  },
                  link: {
                    tool: "hr-employee",
                    urlPathParams: { employeeId: row.employeeId },
                  },
                })),
                filteredTotal: people.length,
                nextCursor: null,
                link: absentLink,
                note,
              }
            : undefined,
        requestsToApprove: toApprove
          ? countFigure(toApprove.data.total, {
              link: {
                tool: HR_TIME_OFF_ALIAS,
                label: t("tags.timeOff"),
                data: { companyId, scope: TimeOffRequestScope.TO_APPROVE },
              },
              better: "lower",
            })
          : undefined,
      });
    } catch (error) {
      logger.error("Failed to read HR figures", parseError(error));
      return hrServerError(locale);
    }
  }
}

function peopleTable(
  label: string,
  rows: Groups["rows"],
  link: SenseLink,
  t: HrT,
): Groups {
  return {
    kind: "groups",
    columns: [
      textColumn("label", label),
      numberColumn("people", t("response.employeeCount")),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    link,
  };
}

function employeesLink(
  companyId: string,
  t: HrT,
  filter?: { departmentId: string } | { employmentType: string },
): SenseLink {
  return {
    tool: HR_EMPLOYEES_ALIAS,
    label: t("tags.employee"),
    data: { companyId, ...filter },
  };
}

async function readDepartments(companyId: string, t: HrT): Promise<Groups> {
  const rows = await db
    .select({
      id: hrDepartments.id,
      name: hrDepartments.name,
      people: count(),
    })
    .from(hrEmployees)
    .leftJoin(hrDepartments, eq(hrDepartments.id, hrEmployees.departmentId))
    .where(
      and(eq(hrEmployees.companyId, companyId), eq(hrEmployees.isActive, true)),
    )
    .groupBy(hrDepartments.id, hrDepartments.name)
    .orderBy(sql`count(*) desc`, sql`lower(${hrDepartments.name}) nulls last`);
  return peopleTable(
    t("response.department"),
    rows.map(({ id, name, people }) => ({
      key: id ?? "none",
      cells: { label: name ?? t("figures.noDepartment"), people },
      // The list cannot ask for people without a department.
      link: id ? employeesLink(companyId, t, { departmentId: id }) : undefined,
    })),
    employeesLink(companyId, t),
    t,
  );
}

async function readTypes(companyId: string, t: HrT): Promise<Groups> {
  const rows = await db
    .select({ type: hrEmployees.employmentType, people: count() })
    .from(hrEmployees)
    .where(
      and(eq(hrEmployees.companyId, companyId), eq(hrEmployees.isActive, true)),
    )
    .groupBy(hrEmployees.employmentType)
    .orderBy(sql`count(*) desc`, hrEmployees.employmentType);
  return peopleTable(
    t("fields.employmentType.label"),
    rows.map(({ type, people }) => ({
      key: type,
      cells: { label: t(type), people },
      link: employeesLink(companyId, t, { employmentType: type }),
    })),
    employeesLink(companyId, t),
    t,
  );
}

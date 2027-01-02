/**
 * Who is there Repository
 * OWNER, ADMIN and ACCOUNTANT see everybody; other members themselves and
 * the people they manage, as in the list of requests.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import {
  canSeePrivate,
  directReportIds,
  hrServerError,
  isHrAdmin,
  linkedEmployeeIds,
  resolveHrCompany,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { todayIso } from "../../shared/time-off";
import { weekOf } from "../../shared/work-calendar";
import { summarizeDay } from "./day";
import type {
  TimeOffTeamRequestOutput,
  TimeOffTeamResponseOutput,
} from "./definition";
import { loadTeamWeek } from "./week";

export class TimeOffTeamRepository {
  static async getWeek(
    data: TimeOffTeamRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffTeamResponseOutput>> {
    const dayApplied = data.day ? isoDay(data.day) : todayIso();
    const week = weekOf(dayApplied);
    try {
      const resolved = await resolveHrCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      const ownTeamOnly = member !== null && !canSeePrivate(member.role);
      const visible =
        member && ownTeamOnly
          ? [
              ...(await linkedEmployeeIds(db, member.companyId, userId)),
              ...(await directReportIds(db, member.companyId, userId)),
            ]
          : undefined;
      if (!member || visible?.length === 0) {
        return success({
          selectedCompanyId: member?.companyId ?? null,
          dayApplied,
          summary: summarizeDay([], dayApplied, locale),
          ownTeamOnly,
          canWrite: false,
          canDecide: false,
          people: [],
        });
      }
      const { companyId } = member;
      const people = await loadTeamWeek({
        companyId,
        week,
        visible,
        departmentId: data.departmentId,
        locale,
      });
      return success({
        selectedCompanyId: companyId,
        dayApplied,
        summary: summarizeDay(people, dayApplied, locale),
        ownTeamOnly,
        canWrite: member.role !== CompanyMemberRole.VIEWER,
        // Admins decide for everybody, a manager for the people below them.
        canDecide:
          isHrAdmin(member.role) ||
          (member.role !== CompanyMemberRole.VIEWER &&
            (await directReportIds(db, companyId, userId)).length > 0),
        people,
      });
    } catch (error) {
      logger.error("Failed to read who is there", parseError(error));
      return hrServerError(locale);
    }
  }
}

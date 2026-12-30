/**
 * CRM Activity List Repository
 * Open activities by default; due filters compare calendar days in UTC.
 * "This week" runs from today to the coming Sunday.
 */

import "server-only";

import {
  and,
  asc,
  count,
  eq,
  gte,
  ilike,
  isNull,
  lt,
  lte,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { documentSearchPattern } from "@/finance/document-list";

import { crmActivities, crmOpportunities } from "../../db";
import { CrmActivityDue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { canWriteCrm, resolveCrmCompany, todayDay } from "../../shared/access";
import type {
  CrmActivityListRequestOutput,
  CrmActivityListResponseOutput,
} from "./definition";

/** Last day (Sunday) of the ISO week that contains `today`. */
export function endOfWeek(today: string): string {
  const date = new Date(`${today}T00:00:00.000Z`);
  const offset = (7 - date.getUTCDay()) % 7;
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export class CrmActivityListRepository {
  static async listActivities(
    userId: string,
    data: CrmActivityListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmActivityListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const pageSize = data.pageSize;
    try {
      const access = await resolveCrmCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({
          selectedCompanyId: null,
          canWrite: false,
          total: 0,
          currentPage: 1,
          pageSizeApplied: pageSize,
          activities: [],
        });
      }
      const { companyId, role } = access.data;
      const today = todayDay();
      const dueCondition =
        data.due === CrmActivityDue.OVERDUE
          ? lt(crmActivities.dueDate, today)
          : data.due === CrmActivityDue.TODAY
            ? eq(crmActivities.dueDate, today)
            : data.due === CrmActivityDue.WEEK
              ? and(
                  gte(crmActivities.dueDate, today),
                  lte(crmActivities.dueDate, endOfWeek(today)),
                )
              : undefined;
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const conditions: (SQL | undefined)[] = [
        eq(crmActivities.companyId, companyId),
        data.includeDone ? undefined : isNull(crmActivities.doneAt),
        dueCondition,
        pattern
          ? or(
              ilike(crmActivities.summary, pattern),
              ilike(crmActivities.note, pattern),
              ilike(crmOpportunities.title, pattern),
            )
          : undefined,
        data.kind ? eq(crmActivities.kind, data.kind) : undefined,
        data.mine ? eq(crmActivities.assignedUserId, userId) : undefined,
        data.opportunityId
          ? eq(crmActivities.opportunityId, data.opportunityId)
          : undefined,
      ];
      const where = and(...conditions);
      const [{ value: total }] = await db
        .select({ value: count() })
        .from(crmActivities)
        .innerJoin(
          crmOpportunities,
          eq(crmOpportunities.id, crmActivities.opportunityId),
        )
        .where(where);
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const currentPage = Math.min(data.page, lastPage);
      const rows = await db
        .select({
          activity: crmActivities,
          opportunityTitle: crmOpportunities.title,
          assignedName: users.publicName,
          contactName: sql<
            string | null
          >`coalesce(${crmOpportunities.contactName}, ${contactPartners.name}, ${crmOpportunities.companyName})`,
          phone: sql<
            string | null
          >`coalesce(${crmOpportunities.phone}, ${contactPartners.phone})`,
        })
        .from(crmActivities)
        .innerJoin(
          crmOpportunities,
          eq(crmOpportunities.id, crmActivities.opportunityId),
        )
        .leftJoin(
          contactPartners,
          and(
            eq(contactPartners.id, crmOpportunities.partnerId),
            eq(contactPartners.companyId, crmOpportunities.companyId),
          ),
        )
        .leftJoin(users, eq(users.id, crmActivities.assignedUserId))
        .where(where)
        .orderBy(
          sql`${crmActivities.dueDate} asc nulls last`,
          asc(crmActivities.createdAt),
        )
        .limit(pageSize)
        .offset((currentPage - 1) * pageSize);
      return success({
        selectedCompanyId: companyId,
        canWrite: canWriteCrm(role),
        total,
        currentPage,
        pageSizeApplied: pageSize,
        activities: rows.map(
          ({
            activity,
            opportunityTitle,
            assignedName,
            contactName,
            phone,
          }) => ({
            id: activity.id,
            summary: activity.summary,
            kind: activity.kind,
            opportunityId: activity.opportunityId,
            opportunityTitle,
            contactName,
            phone,
            dueDate: activity.dueDate,
            assignedName,
            overdue:
              activity.doneAt === null &&
              activity.dueDate !== null &&
              activity.dueDate < today,
            doneAt: activity.doneAt?.toISOString() ?? null,
          }),
        ),
      });
    } catch (error) {
      logger.error("Failed to list CRM activities", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

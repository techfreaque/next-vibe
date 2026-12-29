/**
 * CRM server helpers: resolve the active company, check the caller's company
 * role and find records without leaking other companies.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { crmActivities, crmOpportunities, crmStages } from "../db";
import { scopedTranslation } from "../i18n";

export type CrmTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
type CrmRole = typeof CompanyMemberRoleValue;

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** OWNER, ADMIN, ACCOUNTANT and MEMBER work the pipeline; VIEWER reads. */
export function canWriteCrm(role: string): boolean {
  return WRITE_ROLES.includes(role);
}

export interface CrmAccess {
  companyId: string;
  role: CrmRole;
}

/** Check the caller's role in a company. */
export async function authorizeCrmCompany(
  userId: string,
  companyId: string,
  minimumRole: CrmRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CrmAccess>> {
  const { t } = scopedTranslation.scopedT(locale);
  const access = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
  );
  if (!access.success) {
    return fail({
      message: t("errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({ companyId, role: access.data.role });
}

/**
 * The given company, or the caller's first active company by name. Null when
 * the caller belongs to no company.
 */
export async function resolveCrmCompany(
  userId: string,
  companyId: string | undefined,
  minimumRole: CrmRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CrmAccess | null>> {
  let selected = companyId;
  if (!selected) {
    const [first] = await db
      .select({ companyId: companyMembers.companyId })
      .from(companyMembers)
      .innerJoin(companies, eq(companies.id, companyMembers.companyId))
      .where(
        and(
          eq(companyMembers.userId, userId),
          activeCompanyOperationsMembership(),
          eq(companies.isActive, true),
        ),
      )
      .orderBy(asc(companies.name))
      .limit(1);
    if (!first) {
      return success(null);
    }
    selected = first.companyId;
  }
  return authorizeCrmCompany(userId, selected, minimumRole, logger, locale);
}

type CrmRecordKind = "opportunity" | "stage" | "activity";

async function recordCompany(
  kind: CrmRecordKind,
  id: string,
): Promise<string | undefined> {
  if (kind === "opportunity") {
    const [row] = await db
      .select({ companyId: crmOpportunities.companyId })
      .from(crmOpportunities)
      .where(eq(crmOpportunities.id, id));
    return row?.companyId;
  }
  if (kind === "stage") {
    const [row] = await db
      .select({ companyId: crmStages.companyId })
      .from(crmStages)
      .where(eq(crmStages.id, id));
    return row?.companyId;
  }
  const [row] = await db
    .select({ companyId: crmActivities.companyId })
    .from(crmActivities)
    .where(eq(crmActivities.id, id));
  return row?.companyId;
}

/**
 * Resolve a record's company and check the caller's role there. A missing
 * record and a foreign company both answer NOT_FOUND / FORBIDDEN without
 * revealing the other company's data.
 */
export async function authorizeCrmRecord(
  kind: CrmRecordKind,
  id: string,
  userId: string,
  minimumRole: CrmRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<CrmAccess>> {
  const { t } = scopedTranslation.scopedT(locale);
  const companyId = await recordCompany(kind, id);
  if (!companyId) {
    return fail({
      message:
        kind === "stage"
          ? t("errors.stageNotFound")
          : kind === "activity"
            ? t("errors.activityNotFound")
            : t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  // Another company's record answers like a missing one (no id oracle).
  if (!(await isCompanyMember(db, companyId, userId))) {
    const authorized = await authorizeCrmCompany(
      userId,
      companyId,
      minimumRole,
      logger,
      locale,
    );
    // Platform admins without a membership still pass.
    if (!authorized.success) {
      return fail({
        message:
          kind === "stage"
            ? t("errors.stageNotFound")
            : kind === "activity"
              ? t("errors.activityNotFound")
              : t("errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    return authorized;
  }
  return authorizeCrmCompany(userId, companyId, minimumRole, logger, locale);
}

/** True when the user is an active member of the company. */
export async function isCompanyMember(
  client: Pick<typeof db, "select">,
  companyId: string,
  userId: string,
): Promise<boolean> {
  const [member] = await client
    .select({ id: companyMembers.id })
    .from(companyMembers)
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
      ),
    )
    .limit(1);
  return Boolean(member);
}

/** Today as YYYY-MM-DD (UTC), the reference for due and overdue. */
export function todayDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Two-decimal number from a numeric column value. */
export function money(value: string | number | null): number | null {
  if (value === null) {
    return null;
  }
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : null;
}

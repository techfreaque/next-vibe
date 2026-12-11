/**
 * CRM server helpers: resolve the active company, check the caller's company
 * role, find records without leaking other companies, create the default
 * pipeline stages and name stages in the viewer's locale.
 */

import "server-only";

import { and, asc, count, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies, companyMembers } from "@/companies/db";
import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import {
  crmActivities,
  crmOpportunities,
  type CrmStage,
  crmStages,
} from "../db";
import { type CrmT, scopedTranslation } from "../i18n";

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
          eq(companyMembers.isActive, true),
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

/** Default pipeline: translation key, probability, won stage. */
export const DEFAULT_STAGES = [
  { nameKey: "stages.new", probability: 10, isWonStage: false },
  { nameKey: "stages.qualified", probability: 25, isWonStage: false },
  { nameKey: "stages.proposal", probability: 50, isWonStage: false },
  { nameKey: "stages.negotiation", probability: 75, isWonStage: false },
  { nameKey: "stages.won", probability: 100, isWonStage: true },
] as const;

type DefaultStageKey = (typeof DEFAULT_STAGES)[number]["nameKey"];

function isDefaultStageKey(key: string): key is DefaultStageKey {
  return DEFAULT_STAGES.some((stage) => stage.nameKey === key);
}

/** Stage name in the viewer's locale: the translated key, else the name. */
export function stageDisplayName(
  stage: Pick<CrmStage, "name" | "nameKey">,
  t: CrmT,
): string {
  if (stage.nameKey && isDefaultStageKey(stage.nameKey)) {
    return t(stage.nameKey);
  }
  return stage.name ?? stage.nameKey ?? "";
}

/**
 * Create the default stages for a company that has never had any. Locks the
 * company row so two first requests create them once.
 */
export async function ensureDefaultStages(companyId: string): Promise<void> {
  const [existing] = await db
    .select({ value: count() })
    .from(crmStages)
    .where(eq(crmStages.companyId, companyId));
  if ((existing?.value ?? 0) > 0) {
    return;
  }
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from companies where id = ${companyId} for update`,
    );
    const [again] = await tx
      .select({ value: count() })
      .from(crmStages)
      .where(eq(crmStages.companyId, companyId));
    if ((again?.value ?? 0) > 0) {
      return;
    }
    await tx.insert(crmStages).values(
      DEFAULT_STAGES.map((stage, index) => ({
        companyId,
        nameKey: stage.nameKey,
        sequence: (index + 1) * 10,
        probability: stage.probability,
        isWonStage: stage.isWonStage,
      })),
    );
  });
}

/** Active stages of a company in pipeline order. */
export async function activeStages(
  client: Pick<typeof db, "select">,
  companyId: string,
): Promise<CrmStage[]> {
  return client
    .select()
    .from(crmStages)
    .where(
      and(eq(crmStages.companyId, companyId), eq(crmStages.isActive, true)),
    )
    .orderBy(asc(crmStages.sequence), asc(crmStages.createdAt));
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
        eq(companyMembers.isActive, true),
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

/**
 * Company access for reorder rules and replenishment: the given company or
 * the caller's first one, the caller's role and whether it may write.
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

import { scopedTranslation } from "./i18n";

type CompanyRole = typeof CompanyMemberRoleValue;

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** OWNER, ADMIN, ACCOUNTANT and MEMBER set rules and order; VIEWER reads. */
export function canWriteReplenishment(role: string): boolean {
  return WRITE_ROLES.includes(role);
}

export interface ReplenishmentAccess {
  companyId: string;
  role: CompanyRole;
}

/**
 * The given company, or the caller's first active company by name, with the
 * caller's role. Null when the caller belongs to no company; FORBIDDEN when
 * the caller lacks the role there.
 */
export async function resolveReplenishmentCompany(
  userId: string,
  companyId: string | undefined,
  minimumRole: CompanyRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<ReplenishmentAccess | null>> {
  const { t } = scopedTranslation.scopedT(locale);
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
  const access = await CompanyAuthRepository.requireMember(
    userId,
    selected,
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
  return success({ companyId: selected, role: access.data.role });
}

/**
 * What every travel repository needs first: the company with its country
 * rules, the caller's role and the employee behind a login.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { fixedAssets } from "@/assets/db";
import { companies, type CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { hrEmployees } from "@/hr/db";

import { scopedTranslation, type TravelTranslationKey } from "../i18n";
import { getTravelProfile, type TravelProfile } from "./country-rules";

export type TravelReader = Pick<typeof db, "select">;
type ErrorType = (typeof ErrorResponseTypes)[keyof typeof ErrorResponseTypes];

const FINANCE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
];
export const TRAVEL_APPROVER_ROLES: readonly CompanyMember["role"][] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
];

export function isTravelFinance(role: CompanyMember["role"]): boolean {
  return FINANCE_ROLES.includes(role);
}

export function isTravelApprover(role: CompanyMember["role"]): boolean {
  return TRAVEL_APPROVER_ROLES.includes(role);
}

export function travelFail<T>(
  locale: CountryLanguage,
  key: TravelTranslationKey,
  errorType: ErrorType,
  params?: Record<string, string | number>,
): ResponseType<T> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(key, params), errorType });
}

export interface TravelCompany {
  member: CompanyMember;
  country: string;
  currency: string;
  profile: TravelProfile;
}

/** Membership plus the country rules; no rules = clear "not configured". */
export async function loadTravelCompany(
  userId: string,
  companyId: string,
  minimumRole: CompanyMember["role"] | null,
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: TravelReader = db,
): Promise<ResponseType<TravelCompany>> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    return member;
  }
  const [company] = await reader
    .select({ country: companies.country, currency: companies.currency })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  if (!company) {
    return travelFail(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  }
  const profile = getTravelProfile(company.country);
  if (!profile) {
    return travelFail(
      locale,
      "errors.notConfigured",
      ErrorResponseTypes.VALIDATION_ERROR,
      {
        country: company.country ?? "-",
      },
    );
  }
  if ((company.currency ?? "").toUpperCase() !== profile.currency) {
    return travelFail(
      locale,
      "errors.notConfiguredCurrency",
      ErrorResponseTypes.VALIDATION_ERROR,
      { currency: profile.currency },
    );
  }
  return success({
    member: member.data,
    country: profile.country,
    currency: profile.currency,
    profile,
  });
}

/** The caller's own active employee record in the company. */
export async function ownEmployeeId(
  reader: TravelReader,
  companyId: string,
  userId: string,
): Promise<string | null> {
  const [row] = await reader
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.companyId, companyId),
        eq(hrEmployees.userId, userId),
        eq(hrEmployees.isActive, true),
      ),
    )
    .limit(1);
  return row?.id ?? null;
}

/** The employee's manager is linked to this login. */
export async function managesEmployee(
  reader: TravelReader,
  employeeId: string,
  userId: string,
): Promise<boolean> {
  const manager = alias(hrEmployees, "travel_manager");
  const [row] = await reader
    .select({ managerUserId: manager.userId })
    .from(hrEmployees)
    .innerJoin(manager, eq(manager.id, hrEmployees.managerId))
    .where(eq(hrEmployees.id, employeeId))
    .limit(1);
  return row !== undefined && row.managerUserId === userId;
}

/** The asset exists in the company's register. */
export async function companyAssetExists(
  reader: TravelReader,
  companyId: string,
  assetId: string,
): Promise<{ id: string; name: string } | null> {
  const [row] = await reader
    .select({ id: fixedAssets.id, name: fixedAssets.name })
    .from(fixedAssets)
    .where(
      and(eq(fixedAssets.id, assetId), eq(fixedAssets.companyId, companyId)),
    )
    .limit(1);
  return row ?? null;
}

export function toCents(amount: number | undefined | null): number {
  return amount === undefined || amount === null ? 0 : Math.round(amount * 100);
}

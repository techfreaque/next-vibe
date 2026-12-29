/**
 * Pricelist server helpers: resolve the company and check the caller's role,
 * find a pricelist without leaking other companies, keep one default per
 * company and currency, and shape responses.
 */

import "server-only";

import { and, asc, eq, ne } from "drizzle-orm";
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

import {
  type SalesPricelist,
  type SalesPricelistItem,
  salesPricelists,
} from "../../db";
import { scopedTranslation } from "../i18n";

type PricelistRole = typeof CompanyMemberRoleValue;
type Writer = Pick<typeof db, "update">;

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** OWNER, ADMIN, ACCOUNTANT and MEMBER edit pricelists; VIEWER reads. */
export function canWritePricelists(role: string): boolean {
  return WRITE_ROLES.includes(role);
}

export interface PricelistAccess {
  companyId: string;
  role: PricelistRole;
}

export async function authorizePricelistCompany(
  userId: string,
  companyId: string,
  minimumRole: PricelistRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PricelistAccess>> {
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

/** The given company, or the caller's first active company by name. */
export async function resolvePricelistCompany(
  userId: string,
  companyId: string | undefined,
  minimumRole: PricelistRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PricelistAccess | null>> {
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
  return authorizePricelistCompany(
    userId,
    selected,
    minimumRole,
    logger,
    locale,
  );
}

/** Load a pricelist and check the caller's role in its company. */
export async function authorizePricelist(
  pricelistId: string,
  userId: string,
  minimumRole: PricelistRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PricelistAccess & { pricelist: SalesPricelist }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [pricelist] = await db
    .select()
    .from(salesPricelists)
    .where(eq(salesPricelists.id, pricelistId));
  if (!pricelist) {
    return fail({
      message: t("errors.pricelistNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const access = await authorizePricelistCompany(
    userId,
    pricelist.companyId,
    minimumRole,
    logger,
    locale,
  );
  if (!access.success) {
    return access;
  }
  return success({ ...access.data, pricelist });
}

/** Clear the default flag of the company's other pricelists in the currency. */
export async function clearOtherDefaults(
  tx: Writer,
  companyId: string,
  currency: string,
  keepId: string,
): Promise<void> {
  await tx
    .update(salesPricelists)
    .set({ isDefault: false, updatedAt: new Date() })
    .where(
      and(
        eq(salesPricelists.companyId, companyId),
        eq(salesPricelists.currency, currency),
        eq(salesPricelists.isDefault, true),
        ne(salesPricelists.id, keepId),
      ),
    );
}

export interface PricelistSummary {
  id: string;
  companyId: string;
  name: string;
  currency: string;
  isDefault: boolean;
  isActive: boolean;
}

export function pricelistSummary(row: SalesPricelist): PricelistSummary {
  return {
    id: row.id,
    companyId: row.companyId,
    name: row.name,
    currency: row.currency,
    isDefault: row.isDefault,
    isActive: row.isActive,
  };
}

export interface PricelistItemSummary {
  id: string;
  productId: string | null;
  productName: string | null;
  minQuantity: number;
  fixedPrice: number | null;
  discountPercent: number | null;
  validFrom: Date | null;
  validTo: Date | null;
  sortOrder: number;
}

export function pricelistItemSummary(
  item: SalesPricelistItem,
  productName: string | null,
): PricelistItemSummary {
  return {
    id: item.id,
    productId: item.productId,
    productName,
    minQuantity: item.minQuantity,
    fixedPrice: item.fixedPrice,
    discountPercent: item.discountPercent,
    validFrom: item.validFrom,
    validTo: item.validTo,
    sortOrder: item.sortOrder,
  };
}

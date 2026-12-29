/**
 * Vendor price server helpers: resolve the active company and the caller's
 * role, load usable price rows, validate references and keep one preferred
 * vendor per product.
 */

import "server-only";

import { and, asc, eq, inArray, isNull, ne, or } from "drizzle-orm";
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
import { contactPartners } from "@/contacts/db";
import { catalogProducts } from "@/products/db";

import { purchasingVendorPrices } from "../db";
import { scopedTranslation } from "./i18n";
import {
  calendarDay,
  tierForQuantity,
  type VendorPriceCandidate,
} from "./pick";

export type PurchasingTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
type SelectClient = Pick<typeof db, "select">;
type CompanyRole = typeof CompanyMemberRoleValue;

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** OWNER, ADMIN, ACCOUNTANT and MEMBER buy; VIEWER reads. */
export function canWritePurchasing(role: string): boolean {
  return WRITE_ROLES.includes(role);
}

export interface PurchasingAccess {
  companyId: string;
  role: CompanyRole;
}

/** Check the caller's role in a company; FORBIDDEN otherwise. */
export async function authorizeCompany(
  userId: string,
  companyId: string,
  minimumRole: CompanyRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PurchasingAccess>> {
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
export async function resolveCompany(
  userId: string,
  companyId: string | undefined,
  minimumRole: CompanyRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PurchasingAccess | null>> {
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
  return authorizeCompany(userId, selected, minimumRole, logger, locale);
}

/** Resolve a price's company and check the caller's role there. */
export async function authorizePrice(
  priceId: string,
  userId: string,
  minimumRole: CompanyRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PurchasingAccess>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [row] = await db
    .select({ companyId: purchasingVendorPrices.companyId })
    .from(purchasingVendorPrices)
    .where(eq(purchasingVendorPrices.id, priceId));
  if (!row) {
    return fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  return authorizeCompany(userId, row.companyId, minimumRole, logger, locale);
}

/** The vendor when it is active and belongs to the company. */
export async function companyVendor(
  client: SelectClient,
  companyId: string,
  vendorId: string,
): Promise<{ id: string; defaultCurrency: string } | undefined> {
  const [vendor] = await client
    .select({
      id: contactPartners.id,
      defaultCurrency: contactPartners.defaultCurrency,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, vendorId),
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.isActive, true),
      ),
    );
  return vendor
    ? { id: vendor.id, defaultCurrency: vendor.defaultCurrency ?? "EUR" }
    : undefined;
}

/** True when the product belongs to the company (or is the caller's own). */
export async function isCompanyProduct(
  client: SelectClient,
  companyId: string,
  productId: string,
  userId: string,
): Promise<boolean> {
  const [product] = await client
    .select({ id: catalogProducts.id })
    .from(catalogProducts)
    .where(
      and(
        eq(catalogProducts.id, productId),
        or(
          eq(catalogProducts.companyId, companyId),
          and(
            isNull(catalogProducts.companyId),
            eq(catalogProducts.ownerUserId, userId),
          ),
        ),
      ),
    );
  return Boolean(product);
}

/**
 * Keep one preferred vendor per product: unset every other preferred price
 * of the product in the company. Run in the transaction that sets the new one.
 */
export async function clearOtherPreferred(
  tx: PurchasingTransaction,
  companyId: string,
  productId: string,
  keepPriceId: string,
): Promise<void> {
  await tx
    .update(purchasingVendorPrices)
    .set({ isPreferred: false, updatedAt: new Date() })
    .where(
      and(
        eq(purchasingVendorPrices.companyId, companyId),
        eq(purchasingVendorPrices.productId, productId),
        eq(purchasingVendorPrices.isPreferred, true),
        ne(purchasingVendorPrices.id, keepPriceId),
      ),
    );
}

/**
 * Active price rows of active vendors for the products, with the vendor
 * name. Validity dates are checked by the pick rules.
 */
export async function loadPriceCandidates(
  client: SelectClient,
  companyId: string,
  productIds: readonly string[],
  vendorId?: string,
): Promise<VendorPriceCandidate[]> {
  if (productIds.length === 0) {
    return [];
  }
  return client
    .select({
      id: purchasingVendorPrices.id,
      vendorId: purchasingVendorPrices.vendorId,
      vendorName: contactPartners.name,
      productId: purchasingVendorPrices.productId,
      currency: purchasingVendorPrices.currency,
      price: purchasingVendorPrices.price,
      minQuantity: purchasingVendorPrices.minQuantity,
      leadTimeDays: purchasingVendorPrices.leadTimeDays,
      isPreferred: purchasingVendorPrices.isPreferred,
      validFrom: purchasingVendorPrices.validFrom,
      validTo: purchasingVendorPrices.validTo,
      isActive: purchasingVendorPrices.isActive,
    })
    .from(purchasingVendorPrices)
    .innerJoin(
      contactPartners,
      eq(contactPartners.id, purchasingVendorPrices.vendorId),
    )
    .where(
      and(
        eq(purchasingVendorPrices.companyId, companyId),
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(purchasingVendorPrices.isActive, true),
        eq(contactPartners.isActive, true),
        inArray(purchasingVendorPrices.productId, [...productIds]),
        vendorId ? eq(purchasingVendorPrices.vendorId, vendorId) : undefined,
      ),
    );
}

/** Current tier prices that differ from the document's line prices. */
export async function reviewVendorTierPrices(
  client: SelectClient,
  scope: { companyId: string; vendorId: string; currency: string },
  lines: readonly {
    id: string;
    productId: string | null;
    quantity: number;
    unitPrice: number;
  }[],
): Promise<Map<string, number>> {
  const productIds = [
    ...new Set(
      lines.flatMap(({ productId }) => (productId ? [productId] : [])),
    ),
  ];
  const candidates = await loadPriceCandidates(
    client,
    scope.companyId,
    productIds,
    scope.vendorId,
  );
  const tiersByProduct = Map.groupBy(
    candidates.filter(({ currency }) => currency === scope.currency),
    ({ productId }) => productId,
  );
  const today = calendarDay(new Date());
  const differences = new Map<string, number>();
  for (const line of lines) {
    const tiers = line.productId
      ? tiersByProduct.get(line.productId)
      : undefined;
    const tier = tiers
      ? tierForQuantity(tiers, line.quantity, today)
      : undefined;
    if (tier && tier.price !== line.unitPrice) {
      differences.set(line.id, tier.price);
    }
  }
  return differences;
}

/** Validity window check for requests: the end is not before the start. */
export function validWindow(
  validFrom: Date | null | undefined,
  validTo: Date | null | undefined,
): boolean {
  return !validFrom || !validTo || validTo.getTime() >= validFrom.getTime();
}

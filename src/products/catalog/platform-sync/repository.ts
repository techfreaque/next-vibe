/**
 * Platform catalog sync - Repository
 * The plan and pack pricing config (repository-client productDefinitions) is
 * the one product source. This writes it into catalog_products for every
 * company that sells platform products through a payment provider (a payment
 * accounting offer mapped to a platform SKU), so Products, Inventory, Sales,
 * POS and invoices all read the same rows:
 * - one row per product and interval, matched by SKU (platform-sku.ts)
 * - name, description, EUR base price, billing interval and active flag from
 *   the config (retired packs are switched off, never deleted: old invoice
 *   lines reference them)
 * - one standard price per currency the config sells in (product_prices)
 * Tax rates and categories stay as the company set them.
 * Server-only.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { paymentAccountingOffers } from "@/payment/accounting/db";

import { catalogProducts, productPrices } from "../../db";
import { ProductType } from "../../enum";
import { scopedTranslation as productsScopedTranslation } from "../../i18n";
import { productsRepository } from "../../repository-client";
import {
  platformCatalogEntries,
  type PlatformCatalogEntry,
  platformCatalogSkus,
} from "../platform-sku";
import type { PlatformCatalogSyncResponseOutput } from "./definition";
import { type PlatformCatalogSyncT, scopedTranslation } from "./i18n";

/** Locales whose market price sets one catalog price per currency. */
const PRICE_LOCALES: readonly CountryLanguage[] = ["de-DE", "en-US", "pl-PL"];
/** Catalog rows are operator data written once, in the operator language. */
const CATALOG_LOCALE: CountryLanguage = "en-GLOBAL";
const STANDARD_TIER = "standard";
const BASE_CURRENCY = "EUR";

interface CatalogRowSpec {
  sku: string;
  name: string;
  description: string;
  basePrice: number;
  currency: string;
  isSubscription: boolean;
  billingInterval: "MONTHLY" | "YEARLY" | null;
  isActive: boolean;
  prices: { currency: string; price: number }[];
}

/** Catalog row values for one config entry. Pure. */
export function platformCatalogRowSpec(
  entry: PlatformCatalogEntry,
): CatalogRowSpec {
  const definition =
    productsRepository.getProductDefinitions()[entry.productId];
  const { t } = scopedTranslation.scopedT(CATALOG_LOCALE);
  const productName = productsScopedTranslation
    .scopedT(CATALOG_LOCALE)
    .t(definition.name);
  const credits = String(definition.credits);
  const prices: { currency: string; price: number }[] = [];
  for (const locale of PRICE_LOCALES) {
    const product = productsRepository.getProduct(
      entry.productId,
      locale,
      entry.interval,
    );
    if (!prices.some((p) => p.currency === product.currency)) {
      prices.push({ currency: product.currency, price: product.price });
    }
  }
  const base =
    prices.find((p) => p.currency === BASE_CURRENCY) ?? prices[0] ?? null;
  return {
    sku: entry.sku,
    name:
      entry.interval === "year"
        ? t("catalog.yearly", { name: productName })
        : entry.interval === "month"
          ? t("catalog.monthly", { name: productName })
          : t("catalog.oneTime", { name: productName }),
    description:
      entry.interval === "year"
        ? t("catalog.descYearly", { credits })
        : entry.interval === "month"
          ? t("catalog.descMonthly", { credits })
          : t("catalog.descOneTime", { credits }),
    basePrice: base?.price ?? 0,
    currency: base?.currency ?? BASE_CURRENCY,
    isSubscription: definition.isSubscription,
    billingInterval:
      entry.interval === "year"
        ? "YEARLY"
        : entry.interval === "month"
          ? "MONTHLY"
          : null,
    isActive: definition.status === "active",
    prices,
  };
}

export class PlatformCatalogSyncRepository {
  static async sync(
    logger: EndpointLogger,
    t: PlatformCatalogSyncT,
  ): Promise<ResponseType<PlatformCatalogSyncResponseOutput>> {
    try {
      return success(await PlatformCatalogSyncRepository.syncAll(logger));
    } catch (error) {
      logger.error("Platform catalog sync failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Companies selling platform products: an offer maps to a platform SKU. */
  static async operatorCompanyIds(): Promise<string[]> {
    const rows = await db
      .selectDistinct({ companyId: paymentAccountingOffers.companyId })
      .from(paymentAccountingOffers)
      .innerJoin(
        catalogProducts,
        eq(catalogProducts.id, paymentAccountingOffers.productId),
      )
      .where(inArray(catalogProducts.sku, platformCatalogSkus()));
    return rows.map((row) => row.companyId);
  }

  static async syncAll(
    logger: EndpointLogger,
  ): Promise<PlatformCatalogSyncResponseOutput> {
    const result = {
      companies: 0,
      created: 0,
      updated: 0,
      prices: 0,
      deactivated: 0,
    };
    const specs = platformCatalogEntries().map(platformCatalogRowSpec);
    for (const companyId of await PlatformCatalogSyncRepository.operatorCompanyIds()) {
      const [company] = await db
        .select({ ownerUserId: companies.ownerUserId })
        .from(companies)
        .where(eq(companies.id, companyId));
      if (!company) {
        continue;
      }
      result.companies += 1;
      await db.transaction(async (tx) => {
        const existing = await tx
          .select()
          .from(catalogProducts)
          .where(
            and(
              eq(catalogProducts.companyId, companyId),
              inArray(
                catalogProducts.sku,
                specs.map((spec) => spec.sku),
              ),
            ),
          );
        for (const spec of specs) {
          const row = existing.find((p) => p.sku === spec.sku);
          let productId: string;
          if (!row) {
            const [inserted] = await tx
              .insert(catalogProducts)
              .values({
                companyId,
                ownerUserId: company.ownerUserId,
                name: spec.name,
                description: spec.description,
                sku: spec.sku,
                type: ProductType.DIGITAL,
                basePrice: spec.basePrice,
                currency: spec.currency,
                isSubscription: spec.isSubscription,
                billingInterval: spec.billingInterval,
                isActive: spec.isActive,
              })
              .returning({ id: catalogProducts.id });
            if (!inserted) {
              continue;
            }
            productId = inserted.id;
            result.created += 1;
          } else {
            productId = row.id;
            const changed =
              row.name !== spec.name ||
              row.description !== spec.description ||
              row.type !== ProductType.DIGITAL ||
              row.basePrice !== spec.basePrice ||
              row.currency !== spec.currency ||
              row.isSubscription !== spec.isSubscription ||
              row.billingInterval !== spec.billingInterval ||
              row.isActive !== spec.isActive;
            if (changed) {
              await tx
                .update(catalogProducts)
                .set({
                  name: spec.name,
                  description: spec.description,
                  type: ProductType.DIGITAL,
                  basePrice: spec.basePrice,
                  currency: spec.currency,
                  isSubscription: spec.isSubscription,
                  billingInterval: spec.billingInterval,
                  isActive: spec.isActive,
                  updatedAt: new Date(),
                })
                .where(eq(catalogProducts.id, row.id));
              result.updated += 1;
              if (row.isActive && !spec.isActive) {
                result.deactivated += 1;
              }
            }
          }

          const current = await tx
            .select()
            .from(productPrices)
            .where(
              and(
                eq(productPrices.productId, productId),
                eq(productPrices.tierName, STANDARD_TIER),
              ),
            );
          for (const price of spec.prices) {
            const have = current.find((p) => p.currency === price.currency);
            if (have && have.price === price.price && have.isActive) {
              continue;
            }
            await tx
              .insert(productPrices)
              .values({
                productId,
                currency: price.currency,
                price: price.price,
                tierName: STANDARD_TIER,
                isActive: true,
              })
              .onConflictDoUpdate({
                target: [
                  productPrices.productId,
                  productPrices.currency,
                  productPrices.tierName,
                ],
                set: {
                  price: price.price,
                  isActive: true,
                  updatedAt: new Date(),
                },
              });
            result.prices += 1;
          }
        }
      });
    }
    if (result.created + result.updated + result.prices > 0) {
      logger.info("Platform catalog synced", result);
    }
    return result;
  }
}

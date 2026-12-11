/**
 * Platform catalog SKUs: the one rule that names a sellable plan or pack in
 * catalog_products. The plan/pack config (repository-client productDefinitions)
 * is the source; the catalog rows are generated from it by the platform sync.
 * Sales, invoices, POS and inventory reference these rows by SKU.
 *
 * Client+server safe. No server imports.
 */

import type { PaymentInterval } from "@/payment/providers/types";

import { ProductIds, productsRepository } from "../repository-client";

/** Interval value a checkout or subscription row may carry for yearly billing. */
export function isYearlyInterval(interval: string | null | undefined): boolean {
  return (
    interval === "year" ||
    interval === "YEARLY" ||
    (interval?.endsWith(".yearly") ?? false)
  );
}

/**
 * Catalog SKU of a platform product sold at one interval: the product id, with
 * a "-yearly" suffix for the yearly price.
 */
export function platformCatalogSku(
  productId: string,
  interval: string | null | undefined,
): string {
  return isYearlyInterval(interval) ? `${productId}-yearly` : productId;
}

export interface PlatformCatalogEntry {
  productId: ProductIds;
  interval: PaymentInterval;
  sku: string;
}

/** Every sellable plan and pack at every interval it was ever sold in. */
export function platformCatalogEntries(): PlatformCatalogEntry[] {
  const definitions = productsRepository.getProductDefinitions();
  const entries: PlatformCatalogEntry[] = [];
  for (const productId of Object.values(ProductIds)) {
    if (productId === ProductIds.FREE_TIER) {
      continue;
    }
    for (const interval of definitions[productId].allowedIntervals) {
      entries.push({
        productId,
        interval,
        sku: platformCatalogSku(productId, interval),
      });
    }
  }
  return entries;
}

/** SKUs of all platform catalog rows. */
export function platformCatalogSkus(): string[] {
  return platformCatalogEntries().map((entry) => entry.sku);
}

/**
 * What can ship from where: the company's warehouses with the free stock of
 * the ordered goods, and the message when it is not enough.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { db } from "next-vibe/database";

import { stockLevels, warehouses } from "@/inventory/db";

import type { SalesT } from "../../i18n";

export interface ShippingWarehouse {
  id: string;
  name: string;
  isDefault: boolean;
  /** This warehouse refuses to ship more than it has. */
  blocksShortage: boolean;
  /** Free quantity per product; a product missing here has no stock record. */
  stock: { productId: string; available: number }[];
}

/** Active warehouses, the default one first, with the goods' free stock. */
export async function shippingWarehouses(
  client: Pick<typeof db, "select">,
  companyId: string,
  productIds: readonly string[],
): Promise<ShippingWarehouse[]> {
  const rows = await client
    .select({
      id: warehouses.id,
      name: warehouses.name,
      isDefault: warehouses.isDefault,
      policy: warehouses.negativeStockPolicy,
    })
    .from(warehouses)
    .where(
      and(eq(warehouses.companyId, companyId), eq(warehouses.isActive, true)),
    );
  const levels =
    rows.length && productIds.length
      ? await client
          .select({
            warehouseId: stockLevels.warehouseId,
            productId: stockLevels.productId,
            onHand: stockLevels.quantityOnHand,
            reserved: stockLevels.quantityReserved,
          })
          .from(stockLevels)
          .where(
            and(
              inArray(
                stockLevels.warehouseId,
                rows.map(({ id }) => id),
              ),
              inArray(stockLevels.productId, [...productIds]),
            ),
          )
      : [];
  return rows
    .toSorted(
      (a, b) =>
        Number(b.isDefault) - Number(a.isDefault) ||
        a.name.localeCompare(b.name),
    )
    .map(({ id, name, isDefault, policy }) => ({
      id,
      name,
      isDefault,
      blocksShortage: policy === "BLOCK",
      stock: levels
        .filter((level) => level.warehouseId === id)
        .map((level) => ({
          productId: level.productId,
          available:
            (Math.round(level.onHand * 10_000) -
              Math.round(level.reserved * 10_000)) /
            10_000,
        })),
    }));
}

/** Names the article, what is there and which other warehouse has more. */
export async function shortageMessage(
  client: Pick<typeof db, "select">,
  t: SalesT,
  shortage: {
    companyId: string;
    warehouseId: string;
    productId: string;
    description: string;
    quantity: number;
    locale: CountryLanguage;
  },
): Promise<TranslatedKeyType> {
  const { productId } = shortage;
  const number = new Intl.NumberFormat(stableIntlLocale(shortage.locale), {
    maximumFractionDigits: 4,
  });
  const all = await shippingWarehouses(client, shortage.companyId, [productId]);
  const free = (warehouse: ShippingWarehouse | undefined): number =>
    Math.max(
      0,
      warehouse?.stock.find((level) => level.productId === productId)
        ?.available ?? 0,
    );
  const here = all.find(({ id }) => id === shortage.warehouseId);
  if (!here) {
    return t("errors.insufficientStock");
  }
  const other = all
    .filter(({ id }) => id !== shortage.warehouseId)
    .toSorted((a, b) => free(b) - free(a))[0];
  const params = {
    product: shortage.description,
    needed: number.format(shortage.quantity),
    available: number.format(free(here)),
    warehouse: here.name,
  };
  return other && free(other) > free(here)
    ? t("errors.stockShortElsewhere", {
        ...params,
        other: other.name,
        otherAvailable: number.format(free(other)),
      })
    : t("errors.stockShort", params);
}

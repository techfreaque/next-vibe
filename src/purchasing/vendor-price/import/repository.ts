/**
 * DATANORM Import Repository
 * Matches articles by this supplier's article number. New ones become catalog
 * products with a supplier price; known ones only get the new price, so names
 * and sale prices the company set stay as they are.
 */

import "server-only";

import { promisify } from "node:util";
import { gunzip } from "node:zlib";

import { and, eq, inArray, sql } from "drizzle-orm";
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
import { CompanyMemberRole } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { catalogProducts, productCategories } from "@/products/db";
import { ProductType } from "@/products/enum";
import { getCountryProfile } from "@/tax/compliance/profiles";

import { type PurchasingVendorPrice, purchasingVendorPrices } from "../../db";
import { scopedTranslation } from "../i18n";
import {
  companyVendor,
  type PurchasingTransaction,
  resolveCompany,
} from "../shared";
import {
  applyDiscounts,
  type Datanorm,
  type DatanormArticle,
  type DatanormFile,
  readDatanorm,
} from "./datanorm";
import type {
  DatanormImportRequestOutput,
  DatanormImportResponseOutput,
} from "./definition";
import {
  type ImportRow,
  MAX_IMPORT_ARTICLES,
  MAX_IMPORT_BYTES,
  MAX_IMPORT_UNPACKED_BYTES,
  SHOWN_ROWS,
} from "./model";

const CHUNK = 1000;
const SHOWN_ISSUES = 20;

function chunks<T>(items: readonly T[]): T[][] {
  const batches: T[][] = [];
  for (let start = 0; start < items.length; start += CHUNK) {
    batches.push(items.slice(start, start + CHUNK));
  }
  return batches;
}

/** As the price column stores it. */
const money = (value: number): number => Math.round(value * 10_000) / 10_000;

interface NewProduct {
  article: DatanormArticle;
  listPrice: number | null;
  price: number;
  priceUnit: number;
}

interface NewTier {
  productId: string;
  row: PurchasingVendorPrice;
  minQuantity: number;
  price: number;
}

interface Plan {
  counts: Omit<
    DatanormImportResponseOutput,
    "entered" | "version" | "currency" | "rows" | "categoryCount" | "charsets"
  >;
  /** Supplier prices and products that get the article's new number. */
  renames: { id: string; productId: string; from: string; to: string }[];
  rows: ImportRow[];
  newProducts: NewProduct[];
  updates: {
    id: string;
    price: number;
    priceUnit: number;
    name: string | null;
  }[];
  archive: string[];
  newTiers: NewTier[];
}

/** What the files change for this supplier. Reads only. */
function planImport(
  data: Datanorm,
  existing: readonly PurchasingVendorPrice[],
): Plan {
  const byNumber = Map.groupBy(existing, (row) => row.vendorProductCode ?? "");
  const renames: Plan["renames"] = [];
  const oldNumbers = new Map<string, string>();
  for (const [to, from] of data.renumbered) {
    const old = byNumber.get(from);
    // A new number this supplier already has is left alone.
    if (!old || byNumber.has(to)) {
      continue;
    }
    renames.push(
      ...old.map(({ id, productId }) => ({ id, productId, from, to })),
    );
    byNumber.set(to, old);
    byNumber.delete(from);
    oldNumbers.set(to, from);
  }
  const rows: ImportRow[] = [];
  const newProducts: NewProduct[] = [];
  const updates: Plan["updates"] = [];
  const archive: string[] = [];
  const newTiers: NewTier[] = [];
  const missingGroups = new Set<string>();
  let unchanged = 0;
  let unknown = 0;
  let withoutPrice = 0;
  let withoutListPrice = 0;
  let withoutDiscount = 0;

  const numbers = new Set([
    ...data.articles.keys(),
    ...data.prices.keys(),
    ...data.tiers.keys(),
    ...oldNumbers.keys(),
  ]);
  for (const number of numbers) {
    if (data.deleted.has(number)) {
      continue;
    }
    const article = data.articles.get(number);
    const known = (byNumber.get(number) ?? []).toSorted(
      (a, b) => a.minQuantity - b.minQuantity,
    );
    const base = known[0];
    const show = (
      change: ImportRow["change"],
      price: number | null,
      listPrice: number | null,
    ): void => {
      if (rows.length < SHOWN_ROWS) {
        rows.push({
          number,
          oldNumber: oldNumbers.get(number) ?? null,
          name: article?.name || base?.vendorProductName || number,
          unit: article?.unit ?? "",
          listPrice,
          price,
          change,
        });
      }
    };
    if (!article && !base) {
      unknown += 1;
      continue;
    }
    // A price file is newer than the price on the article itself.
    const quoted = data.prices.get(number) ?? article?.price;
    const per = article?.price.per ?? base?.priceUnit ?? 1;
    let price: number | null = null;
    let listPrice: number | null = null;
    if (quoted && quoted.amount !== null) {
      const amount = quoted.amount / per;
      if (quoted.kind === "net") {
        price = money(amount);
      } else {
        listPrice = money(amount);
        const group = article?.discountGroup;
        const groupDiscount = group
          ? data.discountGroups.get(group)
          : undefined;
        const discounts = quoted.discounts.length
          ? quoted.discounts
          : groupDiscount
            ? [groupDiscount]
            : [];
        if (discounts.length) {
          price = money(applyDiscounts(amount, discounts));
        } else {
          withoutDiscount += 1;
          if (group) {
            missingGroups.add(group);
          }
          // Without the discount a known net price is better than the list.
          price = base ? null : listPrice;
        }
      }
    }
    if (!base) {
      if (!article || price === null) {
        withoutPrice += 1;
        continue;
      }
      if (listPrice === null) {
        withoutListPrice += 1;
      }
      newProducts.push({ article, listPrice, price, priceUnit: per });
      show("changeNew", price, listPrice);
      continue;
    }
    const name = article?.name || base.vendorProductName;
    const next = price ?? base.price;
    if (
      next !== base.price ||
      per !== base.priceUnit ||
      name !== base.vendorProductName ||
      !base.isActive
    ) {
      updates.push({ id: base.id, price: next, priceUnit: per, name });
      show(
        oldNumbers.has(number) ? "changeNumber" : "changePrice",
        next,
        listPrice,
      );
    } else if (oldNumbers.has(number)) {
      show("changeNumber", next, listPrice);
    } else {
      unchanged += 1;
      show("changeSame", next, listPrice);
    }
  }

  // Graduated prices: one more row per quantity from which another one applies.
  const fresh = new Set(newProducts.map(({ article }) => article.number));
  let tierCount = 0;
  for (const [number, tiers] of data.tiers) {
    const known = byNumber.get(number) ?? [];
    const base = known.toSorted((a, b) => a.minQuantity - b.minQuantity)[0];
    if (fresh.has(number)) {
      tierCount += tiers.length;
      continue;
    }
    if (!base || data.deleted.has(number)) {
      continue;
    }
    for (const tier of tiers) {
      tierCount += 1;
      const price = money(tier.price);
      const row = known.find((entry) => entry.minQuantity === tier.minQuantity);
      if (!row) {
        newTiers.push({
          productId: base.productId,
          row: base,
          minQuantity: tier.minQuantity,
          price,
        });
      } else if (row.price !== price || !row.isActive) {
        updates.push({
          id: row.id,
          price,
          priceUnit: row.priceUnit,
          name: row.vendorProductName,
        });
      }
    }
  }

  for (const number of data.deleted) {
    const active = (byNumber.get(number) ?? []).filter((row) => row.isActive);
    if (active.length === 0) {
      continue;
    }
    archive.push(...active.map((row) => row.id));
    if (rows.length < SHOWN_ROWS) {
      rows.push({
        number,
        oldNumber: null,
        name: active[0]?.vendorProductName || number,
        unit: "",
        listPrice: null,
        price: null,
        change: "changeArchived",
      });
    }
  }

  const updated = new Set(updates.map(({ id }) => id));
  return {
    rows,
    newProducts,
    updates,
    archive,
    newTiers,
    renames,
    counts: {
      articleCount: new Set([...numbers, ...data.deleted]).size,
      newCount: newProducts.length,
      updatedCount: updated.size,
      unchangedCount: unchanged,
      archivedCount: archive.length,
      tierCount,
      renumberedCount: oldNumbers.size,
      unknownCount: unknown,
      withoutPriceCount: withoutPrice,
      withoutListPriceCount: withoutListPrice,
      withoutDiscountCount: withoutDiscount,
      missingDiscountGroups: [...missingGroups]
        .toSorted()
        .slice(0, SHOWN_ISSUES),
      unreadableCount: data.unreadable.length,
      unreadable: data.unreadable.slice(0, SHOWN_ISSUES),
    },
  };
}

/** The product groups the new products need, as categories with their names. */
function neededCategories(
  data: Datanorm,
  products: readonly NewProduct[],
): { key: string; parent: string | null; name: string }[] {
  const needed = new Map<
    string,
    { key: string; parent: string | null; name: string }
  >();
  for (const { article } of products) {
    const main = data.groups.get(article.group);
    if (!main) {
      continue;
    }
    needed.set(article.group, { key: article.group, parent: null, name: main });
    const key = `${article.group}|${article.subGroup}`;
    const sub = data.groups.get(key);
    if (sub) {
      needed.set(key, { key, parent: article.group, name: sub });
    }
  }
  // Parents first.
  return [...needed.values()].toSorted(
    (a, b) => Number(a.parent !== null) - Number(b.parent !== null),
  );
}

interface Target {
  companyId: string;
  vendorId: string;
  userId: string;
  currency: string;
  taxRate: number;
}

/** The catalog unit for the common codes; any other stays as written. */
function catalogUnit(unit: string): string | undefined {
  if (/^(ST|STK|STCK|STÜCK|C62|PCE)$/i.test(unit)) {
    return "piece";
  }
  return unit || undefined;
}

const unpack = promisify(gunzip);

/**
 * The files as the wholesaler wrote them; the browser sends them gzipped.
 * Null: unpacked they are larger than one import takes.
 */
async function unpackFiles(
  files: DatanormImportRequestOutput["files"],
): Promise<DatanormFile[] | null> {
  const unpacked: DatanormFile[] = [];
  let left = MAX_IMPORT_UNPACKED_BYTES;
  for (const { filename, file } of files) {
    let bytes = Buffer.from(file, "base64");
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
      const inflated = await unpack(bytes, {
        maxOutputLength: Math.max(left, 1),
      }).catch(() => null);
      if (!inflated) {
        return null;
      }
      bytes = inflated;
    }
    left -= bytes.length;
    if (left < 0) {
      return null;
    }
    unpacked.push({ name: filename, bytes });
  }
  return unpacked;
}

/** One import of a supplier writes at a time, so no article is added twice. */
async function lockVendor(
  tx: PurchasingTransaction,
  vendorId: string,
): Promise<void> {
  await tx
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(eq(contactPartners.id, vendorId))
    .for("update");
}

/** The categories of the new products, by their group keys. */
async function writeCategories(
  target: Target,
  data: Datanorm,
  products: readonly NewProduct[],
): Promise<Map<string, string>> {
  const { companyId, vendorId, userId } = target;
  return db.transaction(async (tx) => {
    await lockVendor(tx, vendorId);
    const categories = await tx
      .select({
        id: productCategories.id,
        name: productCategories.name,
        parentId: productCategories.parentId,
      })
      .from(productCategories)
      .where(eq(productCategories.companyId, companyId));
    const categoryIds = new Map<string, string>();
    for (const needed of neededCategories(data, products)) {
      const parentId = needed.parent
        ? (categoryIds.get(needed.parent) ?? null)
        : null;
      const found = categories.find(
        (entry) => entry.name === needed.name && entry.parentId === parentId,
      );
      const id = found?.id ?? crypto.randomUUID();
      if (!found) {
        await tx.insert(productCategories).values({
          id,
          companyId,
          ownerUserId: userId,
          parentId,
          name: needed.name,
        });
      }
      categoryIds.set(needed.key, id);
    }
    return categoryIds;
  });
}

/** A batch of new articles: products and their supplier prices together. */
async function writeProducts(
  target: Target,
  data: Datanorm,
  batch: readonly NewProduct[],
  categoryIds: ReadonlyMap<string, string>,
): Promise<void> {
  const { companyId, vendorId, userId, currency, taxRate } = target;
  await db.transaction(async (tx) => {
    await lockVendor(tx, vendorId);
    // Another import may have added some of them since the plan was made.
    const taken = new Set(
      (
        await tx
          .select({ number: purchasingVendorPrices.vendorProductCode })
          .from(purchasingVendorPrices)
          .where(
            and(
              eq(purchasingVendorPrices.companyId, companyId),
              eq(purchasingVendorPrices.vendorId, vendorId),
              inArray(
                purchasingVendorPrices.vendorProductCode,
                batch.map(({ article }) => article.number),
              ),
            ),
          )
      ).map(({ number }) => number),
    );
    const prices: (typeof purchasingVendorPrices.$inferInsert)[] = [];
    const products = batch
      .filter(({ article }) => !taken.has(article.number))
      .map(({ article, listPrice, price, priceUnit }) => {
        const productId = crypto.randomUUID();
        const row = {
          companyId,
          vendorId,
          productId,
          vendorProductCode: article.number,
          vendorProductName: article.name || null,
          currency,
          priceUnit,
          isPreferred: true,
        };
        prices.push({ ...row, price, minQuantity: 1 });
        for (const tier of data.tiers.get(article.number) ?? []) {
          prices.push({
            ...row,
            price: money(tier.price),
            minQuantity: tier.minQuantity,
          });
        }
        return {
          id: productId,
          companyId,
          ownerUserId: userId,
          categoryId:
            categoryIds.get(`${article.group}|${article.subGroup}`) ??
            categoryIds.get(article.group),
          name: (article.name || article.number).slice(0, 255),
          description: data.texts.get(article.textKey),
          sku: article.number,
          ean: article.ean || null,
          type: ProductType.PHYSICAL,
          unit: catalogUnit(article.unit),
          // The list price is the wholesaler's suggestion for the sale price.
          basePrice: listPrice ?? 0,
          purchasePrice: price,
          currency,
          defaultTaxRate: taxRate,
        };
      });
    if (products.length === 0) {
      return;
    }
    await tx.insert(catalogProducts).values(products);
    for (const rows of chunks(prices)) {
      await tx.insert(purchasingVendorPrices).values(rows);
    }
  });
}

/** The new article numbers, on the supplier prices and on the products. */
async function writeRenames(
  companyId: string,
  renames: Plan["renames"],
): Promise<void> {
  for (const batch of chunks(renames)) {
    const values = sql.join(
      batch.map(
        ({ id, productId, from, to }) =>
          sql`(${id}::uuid, ${productId}::uuid, ${from}::text, ${to}::text)`,
      ),
      sql`, `,
    );
    await db.transaction(async (tx) => {
      await tx.execute(sql`
        update ${purchasingVendorPrices} as stored
        set vendor_product_code = next.new_number, updated_at = now()
        from (values ${values}) as next(id, product_id, old_number, new_number)
        where stored.id = next.id
      `);
      // A number the company gave the product itself stays.
      await tx.execute(sql`
        update ${catalogProducts} as stored
        set sku = next.new_number, updated_at = now()
        from (values ${values}) as next(id, product_id, old_number, new_number)
        where stored.id = next.product_id and stored.sku = next.old_number
          and stored.company_id = ${companyId}
      `);
    });
  }
}

/** Fills the barcode of known products that have none. */
async function writeEans(
  data: Datanorm,
  existing: readonly PurchasingVendorPrice[],
): Promise<void> {
  const found = existing.flatMap(({ productId, vendorProductCode }) => {
    const ean = data.articles.get(vendorProductCode ?? "")?.ean;
    return ean ? [{ productId, ean }] : [];
  });
  for (const batch of chunks(found)) {
    const values = sql.join(
      batch.map(
        ({ productId, ean }) => sql`(${productId}::uuid, ${ean}::text)`,
      ),
      sql`, `,
    );
    await db.execute(sql`
      update ${catalogProducts} as stored
      set ean = next.ean, updated_at = now()
      from (values ${values}) as next(id, ean)
      where stored.id = next.id and coalesce(stored.ean, '') = ''
    `);
  }
}

/**
 * Writes the plan in batches that each commit on their own, so a large
 * catalogue never holds one long transaction. Importing the same files again
 * finishes what a broken run left.
 */
async function writeImport(
  target: Target,
  data: Datanorm,
  plan: Plan,
): Promise<void> {
  const { companyId, vendorId, currency } = target;
  await writeRenames(companyId, plan.renames);
  const categoryIds = await writeCategories(target, data, plan.newProducts);
  for (const batch of chunks(plan.newProducts)) {
    await writeProducts(target, data, batch, categoryIds);
  }
  for (const batch of chunks(plan.newTiers)) {
    await db.insert(purchasingVendorPrices).values(
      batch.map((tier) => ({
        companyId,
        vendorId,
        productId: tier.productId,
        vendorProductCode: tier.row.vendorProductCode,
        vendorProductName: tier.row.vendorProductName,
        currency,
        priceUnit: tier.row.priceUnit,
        price: tier.price,
        minQuantity: tier.minQuantity,
        isPreferred: tier.row.isPreferred,
      })),
    );
  }
  const now = new Date().toISOString();
  for (const batch of chunks(plan.updates)) {
    const values = sql.join(
      batch.map(
        (update) =>
          sql`(${update.id}::uuid, ${update.price}::numeric, ${update.priceUnit}::integer, ${update.name}::text)`,
      ),
      sql`, `,
    );
    await db.execute(sql`
      update ${purchasingVendorPrices} as stored
      set price = next.price, price_unit = next.price_unit,
        vendor_product_name = next.name, currency = ${currency},
        is_active = true, updated_at = ${now}::timestamp
      from (values ${values}) as next(id, price, price_unit, name)
      where stored.id = next.id
    `);
  }
  for (const batch of chunks(plan.archive)) {
    await db
      .update(purchasingVendorPrices)
      .set({ isActive: false, isPreferred: false, updatedAt: new Date() })
      .where(inArray(purchasingVendorPrices.id, batch));
  }
}

export class DatanormImportRepository {
  static async importFiles(
    userId: string,
    data: DatanormImportRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatanormImportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      // New products need what creating one needs.
      const access = await resolveCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return fail({
          message: t("errors.noCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = access.data;
      const tooLarge = (): ResponseType<DatanormImportResponseOutput> =>
        fail({
          message: t("datanorm.errors.tooLarge"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      const sent = data.files.reduce(
        (sum, { file }) => sum + Buffer.byteLength(file, "base64"),
        0,
      );
      if (sent > MAX_IMPORT_BYTES) {
        return tooLarge();
      }
      const files = await unpackFiles(data.files);
      if (!files) {
        return tooLarge();
      }
      const read = await readDatanorm(files);
      if (!read) {
        return fail({
          message: t("datanorm.errors.notDatanorm"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        read.articles.size +
          read.prices.size +
          read.deleted.size +
          read.renumbered.size ===
        0
      ) {
        return fail({
          message: t("datanorm.errors.noArticles"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        Math.max(read.articles.size, read.prices.size) > MAX_IMPORT_ARTICLES
      ) {
        return fail({
          message: t("datanorm.errors.tooMany", {
            max: String(MAX_IMPORT_ARTICLES),
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const vendor = await companyVendor(db, companyId, data.vendorId);
      if (!vendor) {
        return fail({
          message: t("errors.vendorNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const numbers = [
        ...new Set([
          ...read.articles.keys(),
          ...read.prices.keys(),
          ...read.tiers.keys(),
          ...read.deleted,
          ...read.renumbered.keys(),
          ...read.renumbered.values(),
        ]),
      ];
      const existing: PurchasingVendorPrice[] = [];
      for (const batch of chunks(numbers)) {
        const found = await db
          .select()
          .from(purchasingVendorPrices)
          .where(
            and(
              eq(purchasingVendorPrices.companyId, companyId),
              eq(purchasingVendorPrices.vendorId, vendor.id),
              inArray(purchasingVendorPrices.vendorProductCode, batch),
            ),
          );
        for (const row of found) {
          existing.push(row);
        }
      }
      const [company] = await db
        .select({ country: companies.country })
        .from(companies)
        .where(eq(companies.id, companyId));
      const currency = read.currency ?? vendor.defaultCurrency;
      const plan = planImport(read, existing);
      const categoryCount = neededCategories(read, plan.newProducts).length;
      if (data.enter) {
        try {
          await writeImport(
            {
              companyId,
              vendorId: vendor.id,
              userId,
              currency,
              taxRate:
                getCountryProfile(company?.country).vatRates.find(
                  (rate) => rate.isDefault,
                )?.rate ?? 0,
            },
            read,
            plan,
          );
          // After the renames, so a renumbered article is found by its number.
          const renamed = new Map(plan.renames.map(({ id, to }) => [id, to]));
          await writeEans(
            read,
            existing.map((row) => ({
              ...row,
              vendorProductCode: renamed.get(row.id) ?? row.vendorProductCode,
            })),
          );
        } catch (error) {
          logger.error("DATANORM import stopped partway", parseError(error));
          return fail({
            message: t("datanorm.errors.partial"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        logger.info("DATANORM imported", {
          vendorId: vendor.id,
          newCount: plan.counts.newCount,
          updatedCount: plan.counts.updatedCount,
        });
      }
      return success({
        ...plan.counts,
        entered: data.enter,
        version: read.version,
        currency,
        charsets: [...read.charsets],
        categoryCount,
        rows: plan.rows,
      });
    } catch (error) {
      logger.error("DATANORM import failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

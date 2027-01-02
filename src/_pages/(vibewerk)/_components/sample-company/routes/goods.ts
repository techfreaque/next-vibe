import stock from "@/inventory/stock/list/definition";
import get from "@/products/catalog/[productId]/get/definition";
import update, {
  type CatalogUpdateRequestOutput,
} from "@/products/catalog/[productId]/update/definition";
import catalog from "@/products/catalog/list/definition";
import { TaxType } from "@/tax/enum";
import rates from "@/tax/rate/list/definition";

import { GOODS, noon } from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import { samplePlace } from "../../samples/place";
import type { SampleCompany } from "../company";
import { found, ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";

/** What the visitor changed on a product. */
const changes = new WeakMap<
  SampleCompany,
  Map<string, NonNullable<CatalogUpdateRequestOutput["fields"]>>
>();

export const goodsAnswers = [
  sampleAnswer(catalog.GET, ({ records }, { data }) => {
    const wanted = data.filters ?? {};
    const products = records.products.products.filter(
      (row) =>
        found(wanted.search, row.name, row.sku) &&
        (!wanted.type || row.type === wanted.type) &&
        (wanted.isActive === undefined || row.isActive === wanted.isActive) &&
        !wanted.categoryId,
    );
    return { ...records.products, total: products.length, products };
  }),

  sampleAnswer(update.PATCH, (company, { data, urlPathParams }) => {
    const { products } = company.records;
    const product = products.products.find(
      ({ id }) => id === urlPathParams.productId,
    );
    const next = data.fields;
    if (!product || !next) {
      return undefined;
    }
    // Orders, stock and invoices carry the name too.
    if (
      (next.name && next.name !== product.name) ||
      (next.currency && next.currency !== product.currency) ||
      next.categoryId
    ) {
      return ONLY_IN_PROGRAM;
    }
    const own = changes.get(company) ?? new Map();
    changes.set(company, own.set(product.id, next));
    const basePrice = next.basePrice ?? product.basePrice;
    company.change({
      products: {
        ...products,
        products: products.products.map((row) =>
          row === product
            ? {
                ...product,
                basePrice,
                unit: next.unit ?? product.unit,
                sku: next.sku ?? product.sku,
                isActive: next.isActive ?? product.isActive,
              }
            : row,
        ),
      },
    });
    if (product.id === GOODS.socket && basePrice !== product.basePrice) {
      company.finish("price");
    }
    return { result: { id: product.id, name: product.name } };
  }),

  /** The rates of the country today, for the price of a product. */
  sampleAnswer(rates.GET, ({ companyId, records, locale }) => {
    const { country, profile, rate } = samplePlace(locale);
    const since = noon(sampleCalendar().yearsAgo(6, "04-01"));
    const today = sampleCalendar().day(0);
    const now = profile.vatRates.filter(
      (row) =>
        (!row.validFrom || row.validFrom <= today) &&
        (!row.validTo || row.validTo >= today) &&
        // The general rates of 10 and 20 % mean nothing to an American.
        (country !== "US" || row.rate === rate),
    );
    const own = now.some((row) => row.rate === rate)
      ? now
      : [
          {
            code: "VAT",
            name: `${String(Math.round(rate * 1000) / 10)} %`,
            rate,
            validFrom: null,
            validTo: null,
            isDefault: true,
          },
        ];
    return {
      total: own.length,
      rates: own.map(({ code, name, isDefault, ...row }, index) => ({
        id: `00000000-0000-4000-8005-${String(index).padStart(12, "0")}`,
        companyId,
        companyName: records.settings.name,
        name,
        code,
        type: TaxType.VAT,
        rate: row.rate,
        country,
        region: null,
        validFrom: row.validFrom,
        validTo: row.validTo,
        isDefault,
        isActive: true,
        isCompound: false,
        createdAt: since,
        updatedAt: since,
      })),
    };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, call) => {
      const { records, shop, companyId } = company;
      const product = records.products.products.find(
        ({ id }) => id === call.urlPathParams.productId,
      );
      if (!product) {
        return undefined;
      }
      const changed = changes.get(company)?.get(product.id);
      return {
        commerce: {
          companyName: records.settings.name,
          companyCurrency: product.currency,
          canEdit: true,
          canConfigure: false,
          canViewStock: true,
          prices: [],
          offers: [],
        },
        result: {
          id: product.id,
          companyId,
          name: product.name,
          description: changed?.productDescription ?? null,
          sku: product.sku,
          ean: null,
          type: product.type,
          unit: product.unit,
          basePrice: product.basePrice,
          currency: product.currency,
          defaultTaxRate: changed?.defaultTaxRate ?? shop.rate,
          categoryId: null,
          imageUrl: null,
          isActive: product.isActive,
          isSubscription: false,
          billingInterval: null,
          createdAt: product.createdAt,
          updatedAt: product.createdAt,
        },
      };
    }),
  ),

  sampleAnswer(stock.GET, ({ records: { inventory } }, { data }) => {
    const stockLevels = inventory.stockLevels.filter(
      (row) =>
        found(data.search, row.productName, row.sku, row.warehouseName) &&
        (!data.status || row.stockStatus === data.status) &&
        (!data.warehouseId || row.warehouseId === data.warehouseId) &&
        (!data.productId || row.productId === data.productId),
    );
    return { ...inventory, stockLevels };
  }),
];

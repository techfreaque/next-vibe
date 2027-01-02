import stock from "@/inventory/stock/list/definition";
import get from "@/products/catalog/[productId]/get/definition";
import catalog from "@/products/catalog/list/definition";

import { vatRate } from "../../samples/app-samples";
import { samplePlace } from "../../samples/place";
import { found, sampleAnswer, toLookAt } from "./answer";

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

  toLookAt(
    sampleAnswer(get.GET, ({ records, locale, companyId }, call) => {
      const product = records.products.products.find(
        ({ id }) => id === call.urlPathParams.productId,
      );
      if (!product) {
        return undefined;
      }
      return {
        commerce: {
          companyName: records.settings.name,
          companyCurrency: product.currency,
          canEdit: false,
          canConfigure: false,
          canViewStock: true,
          prices: [],
          offers: [],
        },
        result: {
          id: product.id,
          companyId,
          name: product.name,
          description: null,
          sku: product.sku,
          type: product.type,
          unit: product.unit,
          basePrice: product.basePrice,
          currency: product.currency,
          defaultTaxRate: vatRate(samplePlace(locale)),
          categoryId: null,
          imageUrl: null,
          isActive: true,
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

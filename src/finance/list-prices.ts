"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import pricesDefinition from "@/sales/pricelist/prices/definition";

import type { ProductDocumentLine } from "./product-document-lines";

/** The price a line gets on save: null without one, undefined until known. */
export type ListPrice = ((
  line: ProductDocumentLine,
) => number | null | undefined) & { loading?: boolean };

/** Prices of the product lines nobody typed a price for. */
export function useListPrices({
  companyId,
  partnerId,
  pricelistId,
  currency,
  lines,
}: {
  companyId: string | undefined;
  partnerId?: string | null;
  pricelistId?: string | null;
  currency: string | null | undefined;
  lines: readonly ProductDocumentLine[];
}): ListPrice {
  const waiting = new Map(
    lines.flatMap((line) =>
      line.productId && line.unitPrice === undefined && line.quantity > 0
        ? [
            [
              `${line.productId}:${line.quantity}`,
              { productId: line.productId, quantity: line.quantity },
            ] as const,
          ]
        : [],
    ),
  );
  const query = useApiQuery({
    endpoint: pricesDefinition.GET,
    requestData: {
      companyId: companyId ?? "",
      // A required picker starts as an empty text.
      partnerId: partnerId || null,
      pricelistId: pricelistId || null,
      currency: CurrenciesArr.find((code) => code === currency),
      items: [...waiting.values()].slice(0, 100),
    },
    options: { enabled: Boolean(companyId) && waiting.size > 0 },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const prices = query.isLoadingFresh ? undefined : query.data?.prices;
  return Object.assign(
    (line: ProductDocumentLine) =>
      prices?.find(
        (price) =>
          price.productId === line.productId &&
          price.quantity === line.quantity,
      )?.unitPrice,
    { loading: query.isLoadingFresh },
  );
}

"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useState } from "react";

import type { ListPrice } from "@/finance/list-prices";
import type { ProductDocumentLine } from "@/finance/product-document-lines";

import vendorPrices from "../vendor-price/list/definition";
import { calendarDay, tierForQuantity } from "../vendor-price/pick";

/** Preview the same supplier tier that the order applies when it saves. */
export function useSupplierPrices({
  companyId,
  vendorId,
  currency,
  lines,
}: {
  companyId: string | undefined;
  vendorId: string | undefined;
  currency: string;
  lines: readonly ProductDocumentLine[];
}): ListPrice {
  const hasUnpricedProduct = lines.some(
    (line) => line.productId && line.unitPrice === undefined,
  );
  const query = useApiQuery({
    endpoint: vendorPrices.GET,
    requestData: { companyId, vendorId },
    options: {
      enabled: Boolean(companyId && vendorId && hasUnpricedProduct),
      queryKey: `order-supplier-prices:${companyId ?? ""}:${vendorId ?? ""}`,
    },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const prices = query.isLoadingFresh ? undefined : query.data?.prices;
  const candidates = prices
    ?.filter((row) => row.currency === currency)
    .map((row) => ({
      ...row,
      validFrom: row.validFrom ? new Date(row.validFrom) : null,
      validTo: row.validTo ? new Date(row.validTo) : null,
    }));
  const [today] = useState(() => calendarDay(new Date()));

  return (line) => {
    if (
      !companyId ||
      !vendorId ||
      !prices ||
      !line.productId ||
      line.quantity <= 0
    ) {
      return undefined;
    }
    const price = tierForQuantity(
      candidates?.filter((row) => row.productId === line.productId) ?? [],
      line.quantity,
      today,
    );
    // The list caps its rows, so a full page cannot prove that a price is missing.
    return price?.price ?? (prices.length < 1000 ? null : undefined);
  };
}

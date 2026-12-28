"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import warehousesDefinition from "@/inventory/warehouse/list/definition";
import productDefinition from "@/products/catalog/[productId]/get/definition";

/** The name of a product a form was opened for, so the form can show it. */
export function useProductName(
  productId: string | null | undefined,
): string | undefined {
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  return useApiQuery({
    endpoint: productDefinition.GET,
    urlPathParams: { productId: productId ?? "" },
    options: { enabled: interactive && Boolean(productId) },
    logger,
    user,
  }).data?.result?.name;
}

/** The name of a warehouse a form was opened for. */
export function useWarehouseName(
  warehouseId: string | null | undefined,
  companyId?: string,
): string | undefined {
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  return useApiQuery({
    endpoint: warehousesDefinition.GET,
    requestData: { companyId },
    options: { enabled: interactive && Boolean(warehouseId) },
    logger,
    user,
  }).data?.warehouses.find((warehouse) => warehouse.id === warehouseId)?.name;
}

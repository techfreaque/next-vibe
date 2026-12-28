"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import vendorDefinition from "@/purchasing/vendor/[vendorId]/get/definition";

/** The name of a supplier a form was opened for, so the form can show it. */
export function useVendorName(
  vendorId: string | null | undefined,
): string | undefined {
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  return useApiQuery({
    endpoint: vendorDefinition.GET,
    urlPathParams: { vendorId: vendorId ?? "" },
    options: { enabled: interactive && Boolean(vendorId) },
    logger,
    user,
  }).data?.result?.name;
}

"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import logbookDefinition, {
  type VehicleLogbookResponse,
} from "../list/definition";

/** The whole book of a car: what is next on the odometer is decided in it. */
export function useCarBook(
  companyId: string | undefined,
  vehicleId: string | undefined,
): VehicleLogbookResponse | undefined {
  const interactive = useWidgetIsInteractive();
  return useApiQuery({
    endpoint: logbookDefinition.GET,
    requestData: { companyId: companyId ?? "", vehicleId: vehicleId ?? "" },
    options: { enabled: interactive && Boolean(companyId && vehicleId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
}

"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import driveGet, {
  type VehicleTripGetResponse,
} from "../[tripId]/get/definition";

/** The drive a form is about, so the form can name it and start from it. */
export function useDrive(tripId: string | undefined): {
  drive: VehicleTripGetResponse | undefined;
  /** Why the drive cannot be shown. */
  problem: string | undefined;
} {
  const interactive = useWidgetIsInteractive();
  const { data: drive, error } = useApiQuery({
    endpoint: driveGet.GET,
    urlPathParams: { tripId: tripId ?? "" },
    options: { enabled: interactive && Boolean(tripId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  return { drive, problem: error?.message };
}

"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

/** Opens the page of one drive. */
export function useOpenDrive(): (tripId: string) => void {
  const { push } = useWidgetNavigation();
  return (tripId) => {
    void import("../[tripId]/get/definition").then(({ default: def }) =>
      push(def.GET, { urlPathParams: { tripId } }),
    );
  };
}

/** Opens the form of a car, for example to correct its first reading. */
export function useOpenCar(): (car: {
  companyId: string | undefined;
  vehicleId: string | undefined;
}) => void {
  const { push } = useWidgetNavigation();
  return (car) => {
    void import("../../vehicles/definition").then(({ default: def }) =>
      push(def.POST, { data: car, popNavigationOnSuccess: 1 }),
    );
  };
}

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

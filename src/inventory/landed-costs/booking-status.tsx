"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

export function BookingStatus({ booked }: { booked: boolean }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <StatusPill
      status={booked ? "booked" : "skipped"}
      label={booked ? t("list.booked") : t("list.notBooked")}
      variant={booked ? "success" : "warning"}
    />
  );
}

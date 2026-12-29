"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { ReminderStopReason } from "../enum";
import { scopedTranslation } from "../i18n";

const VARIANTS = {
  pending: "info",
  sent: "success",
  failed: "danger",
  stopped: "warning",
  preview: "info",
  skipped: "muted",
} as const;

/** What became of a reminder; one that did not go out says why. */
export function ReminderStatus({
  status,
  stopReason,
}: {
  status: keyof typeof VARIANTS;
  stopReason: ReminderStopReason | null;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <StatusPill
      status={status}
      variant={VARIANTS[status]}
      label={
        stopReason
          ? t(`stopReasons.${stopReason}`)
          : t(`deliveryStatus.${status}`)
      }
    />
  );
}

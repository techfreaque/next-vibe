"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { CloudOrderStatus, type CloudOrderStatusValue } from "../enum";
import { type CloudT, scopedTranslation } from "../i18n";

/** The module's texts, also for a widget inside another endpoint. */
export function useCloudTranslation(): CloudT {
  return scopedTranslation.scopedT(useWidgetLocale()).t;
}

export const CLOUD_STATUS_VARIANT: Readonly<
  Record<typeof CloudOrderStatusValue, StatusPillVariant>
> = {
  [CloudOrderStatus.REQUESTED]: "warning",
  [CloudOrderStatus.AWAITING_PAYMENT]: "muted",
  [CloudOrderStatus.PAID]: "warning",
  [CloudOrderStatus.SETTING_UP]: "info",
  [CloudOrderStatus.READY]: "success",
  [CloudOrderStatus.PAUSED]: "danger",
  [CloudOrderStatus.ENDED]: "muted",
};

export function CloudStatusPill({
  status,
}: {
  status: typeof CloudOrderStatusValue;
}): JSX.Element {
  const t = useCloudTranslation();
  return (
    <StatusPill
      status={status}
      variant={CLOUD_STATUS_VARIANT[status]}
      label={t(status)}
    />
  );
}

export function CloudBackButton(): JSX.Element | null {
  const navigation = useWidgetNavigation();
  const t = useCloudTranslation();
  if (!navigation.canGoBack) {
    return null;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  );
}

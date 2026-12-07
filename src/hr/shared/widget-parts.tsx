"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  TimeOffRequestStatus,
  type TimeOffRequestStatusValue,
  TimeOffUnit,
} from "../enum";
import { scopedTranslation } from "../i18n";

/** Back to the previous page, when there is one. */
export function HrBackButton(): JSX.Element | null {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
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

const STATUS_VARIANT = {
  [TimeOffRequestStatus.DRAFT]: "muted",
  [TimeOffRequestStatus.SUBMITTED]: "warning",
  [TimeOffRequestStatus.APPROVED]: "success",
  [TimeOffRequestStatus.REFUSED]: "danger",
  [TimeOffRequestStatus.CANCELLED]: "muted",
} as const;

export function TimeOffStatusPill({
  status,
}: {
  status: typeof TimeOffRequestStatusValue;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusPill
      status={status}
      label={t(status)}
      variant={STATUS_VARIANT[status]}
    />
  );
}

/** "5 days" / "7.5 hours" in the viewer's language. */
export function useAmountLabel(): (amount: number, unit: string) => string {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (amount, unit) =>
    t(unit === TimeOffUnit.HOURS ? "widget.amountHours" : "widget.amountDays", {
      amount: String(amount),
    });
}

/** A stored "YYYY-MM-DD" as the local-midnight Date the date picker uses. */
export function pickerDay(iso: string | null): Date | undefined {
  if (!iso) {
    return undefined;
  }
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

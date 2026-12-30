"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { documentDateFormatter } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import {
  ProjectStatus,
  type ProjectStatusValue,
  ProjectTaskStatus,
  type ProjectTaskStatusValue,
} from "../enum";
import { scopedTranslation } from "../i18n";

/** Back to the previous page, when there is one. */
export function ProjectsBackButton(): JSX.Element | null {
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

const PROJECT_VARIANT = {
  [ProjectStatus.ACTIVE]: "success",
  [ProjectStatus.ON_HOLD]: "warning",
  [ProjectStatus.DONE]: "muted",
  [ProjectStatus.CANCELLED]: "muted",
} as const;

export function ProjectStatusPill({
  status,
}: {
  status: typeof ProjectStatusValue;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusPill
      status={status}
      label={t(status)}
      variant={PROJECT_VARIANT[status]}
    />
  );
}

export const TASK_VARIANT = {
  [ProjectTaskStatus.BACKLOG]: "muted",
  [ProjectTaskStatus.TODO]: "muted",
  [ProjectTaskStatus.IN_PROGRESS]: "info",
  [ProjectTaskStatus.REVIEW]: "warning",
  [ProjectTaskStatus.WAITING_DEPLOY]: "info",
  [ProjectTaskStatus.WAITING_DECISION]: "warning",
  [ProjectTaskStatus.DONE]: "success",
  [ProjectTaskStatus.CANCELLED]: "muted",
} as const;

export function TaskStatusPill({
  status,
}: {
  status: typeof ProjectTaskStatusValue;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusPill
      status={status}
      label={t(status)}
      variant={TASK_VARIANT[status]}
    />
  );
}

/** "7.5 h" in the viewer's number format. */
export function useHoursLabel(): (hours: number) => string {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (hours) =>
    t("widget.hours", {
      hours: hours.toLocaleString(stableIntlLocale(locale), {
        maximumFractionDigits: 2,
      }),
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

export function formatBillingPeriod(
  from: string,
  to: string,
  locale: CountryLanguage,
): string {
  return documentDateFormatter(locale, { timeZone: "UTC" }).formatRange(
    new Date(from),
    new Date(to),
  );
}

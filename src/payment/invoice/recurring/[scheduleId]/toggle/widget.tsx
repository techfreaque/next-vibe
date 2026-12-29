"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { todayIso, upcomingRecurringDate } from "../../shared/schedule-math";
import getDefinition from "../get/definition";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function RecurringToggleWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const scheduleId = form.watch("scheduleId");
  const resumes = form.watch("isEnabled");
  const schedule = useApiQuery({
    endpoint: getDefinition.GET,
    urlPathParams: { scheduleId },
    options: { enabled: interactive && Boolean(scheduleId) && !data },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.schedule;

  if (data) {
    return (
      <ResultBanner variant="success" title={t("recurring.toggleSuccess")} />
    );
  }
  return (
    <AdminForm
      title={t(
        resumes ? "recurring.resumeQuestion" : "recurring.pauseQuestion",
      )}
      description={schedule && `${schedule.customerName} · ${schedule.title}`}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text: resumes ? "recurring.resumeAction" : "recurring.pauseAction",
          }}
        />
      }
    >
      <ResultBanner
        variant="info"
        title={
          resumes
            ? schedule
              ? t("recurring.resumeConsequence", {
                  date: formatDocDate(
                    upcomingRecurringDate(schedule, todayIso()),
                    locale,
                  ),
                })
              : t("recurring.toggleDescription")
            : t("recurring.pauseConsequence")
        }
      />
    </AdminForm>
  );
}

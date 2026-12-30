"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { FormAlert } from "next-vibe/ui/components/form/form-alert";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { EXPERIMENT_DAILY_LIMIT } from "./figures";
import { DailyResults } from "./widget/daily-results";
import { ExperimentResult } from "./widget/experiment-result";

export function ExperimentsReportWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = toIntlLocale(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const { experiment, startedAt } = field.children;
  const invalidStart =
    form.formState.touchedFields.startedAt &&
    !startedAt.schema.safeParse(form.watch("startedAt")).success;
  const timestamp = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={
          value &&
          t("widget.reportWindow", {
            start: timestamp.format(new Date(value.startedAtUsed)),
            end: timestamp.format(new Date(value.queriedAt)),
          })
        }
      />
      {interactive && (
        <Div className="grid gap-3 @xl:grid-cols-2">
          <SelectFieldWidget fieldName="experiment" field={experiment} />
          <TextFieldWidget
            fieldName="startedAt"
            field={startedAt}
            autoCapitalize="none"
            spellCheck={false}
          />
        </Div>
      )}
      {interactive && invalidStart && (
        <FormAlert
          alert={{
            variant: "destructive",
            message: { message: t("get.errors.validation.description") },
          }}
        />
      )}
      <FormAlertWidget field={{}} />

      {response?.success === false ? null : value ? (
        <>
          {value.view && <SenseDashboardWidget inline />}
          {value.experiments.map((entry) => (
            <ExperimentResult
              key={entry.experiment}
              entry={entry}
              locale={locale}
            />
          ))}
          {(!value.view || value.daily.length > EXPERIMENT_DAILY_LIMIT) && (
            <DailyResults rows={value.daily} locale={locale} />
          )}
        </>
      ) : (
        <LoadingBlock message={t("widget.loading")} />
      )}
    </WidgetShell>
  );
}

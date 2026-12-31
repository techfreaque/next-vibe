"use client";

import {
  DashboardPeriodChoice,
  SenseDashboardWidget,
} from "next-vibe/dataflow/dashboard/widget/dashboard";
import { AnalyticsSegmented } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { X } from "next-vibe/ui/components/icons/X";
import {
  useWidgetForm,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { findModelName } from "../../models/all-models";
import { FAILURES } from "./constants";
import type definition from "./definition";

const ALL = "all";

/** The answers that failed, by kind, model and provider. */
export function FailedAnswers(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const model = form.watch("model");
  const provider = form.watch("provider");
  const set = (
    change: Partial<typeof definition.GET.types.RequestOutput>,
  ): void => {
    for (const field of ["failure", "model", "provider"] as const) {
      if (field in change) {
        form.setValue(field, change[field], { shouldDirty: true });
      }
    }
    submit?.();
  };
  return (
    <SenseDashboardWidget
      filters={
        <Div className="flex flex-wrap items-end gap-3">
          {value?.view && <DashboardPeriodChoice view={value.view} />}
          <AnalyticsSegmented
            label={t("failures.kind")}
            size="field"
            value={form.watch("failure") ?? ALL}
            onSelect={(next) =>
              set({ failure: next === ALL ? undefined : next })
            }
            options={[
              { value: ALL, label: t("failures.all") },
              ...FAILURES.map((failure) => ({
                value: failure,
                label: t(`failures.kinds.${failure}`),
              })),
            ]}
          />
          {(model || provider) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => set({ model: undefined, provider: undefined })}
            >
              {[model && (findModelName(model) ?? model), provider]
                .filter(Boolean)
                .join(" · ")}
              <X className="ml-1 h-3.5 w-3.5" />
            </Button>
          )}
        </Div>
      }
    />
  );
}

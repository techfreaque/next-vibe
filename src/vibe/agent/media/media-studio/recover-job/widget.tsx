"use client";

import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

const stateVariant = {
  ready: "success",
  running: "warning",
  failed: "danger",
  noRetriever: "muted",
} as const;

/** Admin: fetch a finished provider job into the owner's Studio history. */
export default function RecoverMediaJobWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} subtitle={t("description")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <TextFieldWidget
            fieldName="generationId"
            field={field.children.generationId}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "action", icon: "refresh-cw" }}
          />
        </Div>
      )}
      {value && (
        <Div className="flex flex-col gap-3">
          <Div className="grid grid-cols-2 gap-3">
            <MetricCard
              label={t("fields.recovered.label")}
              value={value.recovered ? t("result.yes") : t("result.no")}
            />
            <MetricCard
              label={t("fields.bytes.label")}
              value={
                value.bytes === null
                  ? "-"
                  : `${(value.bytes / 1_000_000).toFixed(1)} MB`
              }
            />
          </Div>
          <Div className="flex flex-col gap-2">
            {value.attempts.map((attempt) => (
              <Div
                key={`${attempt.provider}-${attempt.state}`}
                className="flex flex-wrap items-center gap-2"
              >
                <StatusPill
                  status={attempt.state}
                  variant={stateVariant[attempt.state]}
                  label={`${attempt.provider}: ${t(`states.${attempt.state}`)}`}
                />
                {attempt.detail && (
                  <Span className="text-sm text-muted-foreground">
                    {attempt.detail}
                  </Span>
                )}
              </Div>
            ))}
            {value.attempts.length === 0 && (
              <Span className="text-sm text-muted-foreground">
                {t("result.noRoutes")}
              </Span>
            )}
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}

RecoverMediaJobWidget.cliWidget = true;

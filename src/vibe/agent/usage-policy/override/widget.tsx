"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function UsagePolicyOverrideWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { pop, canGoBack } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => pop()}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("settings.get.widget.back")}
        </Button>
      )}
      <WidgetHeader title={t("override.post.title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <TextFieldWidget fieldName="source" field={field.children.source} />
          <SelectFieldWidget fieldName="mode" field={field.children.mode} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "override.post.submit", icon: "sliders" }}
          />
        </Div>
      )}
      {value && (
        <Div className="flex flex-wrap items-center gap-2">
          {value.override ? (
            <StatusPill
              status={value.override.mode}
              variant={value.override.mode === "pause" ? "danger" : "warning"}
              label={t("override.post.applied", {
                source: value.appliedSource,
                mode: t(`overrideModes.${value.override.mode}`),
                expiresAt: formatTimestamp(value.override.expiresAt, locale),
              })}
            />
          ) : (
            <StatusPill
              status="cleared"
              variant="success"
              label={t("override.post.cleared", {
                source: value.appliedSource,
              })}
            />
          )}
        </Div>
      )}
    </WidgetShell>
  );
}

UsagePolicyOverrideWidget.cliWidget = true;

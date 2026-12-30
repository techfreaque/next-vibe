"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetContext,
  useWidgetForm,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function UsageWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const { submitAndWait, onSubmit } = useWidgetContext();

  if (isMcp && value) {
    const { providers, recommend, recommendOwnerInteractive, evaluatedAt } =
      value;
    return (
      <Span>
        {JSON.stringify({
          providers,
          recommend,
          recommendOwnerInteractive,
          evaluatedAt,
        })}
      </Span>
    );
  }

  const handleOpenPolicySettings = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../usage-policy/settings/definition");
      push(def.default.GET);
    })();
  };

  const handleOpenProviders = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../definition");
      push(def.default.GET);
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("usage.title")}
        actions={
          <Div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenProviders}
            >
              {t("usage.manageProviders")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenPolicySettings}
            >
              {t("usage.managePolicy")}
            </Button>
          </Div>
        }
      />
      {!responseOnly && (
        <Div className="flex flex-col gap-3">
          <FormAlertWidget field={{}} />
          <BooleanFieldWidget
            fieldName="refresh"
            field={field.children.refresh}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "usage.title", icon: "activity" }}
          />
        </Div>
      )}
      {value?.view && (
        <SenseDashboardWidget
          inline
          onReload={async () => {
            form?.setValue("refresh", false);
            if (submitAndWait) {
              await submitAndWait();
            } else {
              onSubmit?.();
            }
          }}
        />
      )}
    </WidgetShell>
  );
}

UsageWidget.cliWidget = true;

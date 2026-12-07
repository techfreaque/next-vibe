"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function EstimatePublicDeclineWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();

  if (data?.status) {
    return (
      <Div className="flex flex-col gap-3">
        <Span className="text-base font-semibold">{t("widget.doneTitle")}</Span>
        <Span className="text-sm text-muted-foreground">
          {t("widget.doneDescription")}
        </Span>
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-4">
      <Span className="text-sm text-muted-foreground">{t("widget.intro")}</Span>
      <TextareaFieldWidget
        fieldName="reason"
        field={withValue(field.children.reason, undefined, null)}
      />
      <FormAlertWidget field={{}} />
      <Div className="flex flex-wrap gap-2">
        {navigation.canGoBack && (
          <Button
            type="button"
            variant="outline"
            className="min-h-10"
            onClick={() => navigation.pop()}
          >
            {t("widget.cancel")}
          </Button>
        )}
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.submit" as const, variant: "destructive" }}
        />
      </Div>
    </Div>
  );
}

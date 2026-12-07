"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function EstimatePublicAcceptWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();

  if (data?.status) {
    return (
      <Div className="flex flex-col gap-3">
        <Span className="text-base font-semibold">{t("widget.doneTitle")}</Span>
        <Span className="text-sm text-muted-foreground">
          {data.acceptedName && data.acceptedAt
            ? t("widget.doneBy", {
                name: data.acceptedName,
                date: formatDocDate(data.acceptedAt, locale),
              })
            : t("widget.doneDescription")}
        </Span>
        {data.orderNumber && (
          <Span className="text-sm">
            {t("widget.orderNumber", { number: data.orderNumber })}
          </Span>
        )}
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-4">
      <Span className="text-sm text-muted-foreground">{t("widget.intro")}</Span>
      <TextFieldWidget
        fieldName="name"
        field={withValue(field.children.name, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="confirmTerms"
        field={withValue(field.children.confirmTerms, undefined, null)}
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
          field={{ text: "widget.submit" as const }}
        />
      </Div>
    </Div>
  );
}

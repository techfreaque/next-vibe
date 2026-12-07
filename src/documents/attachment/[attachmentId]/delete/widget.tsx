"use client";

import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AttachmentDeleteWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  if (result?.id && (responseOnly || !interactive)) {
    return (
      <WidgetShell layout="compact">
        <Span>{t("delete.widget.done", { filename: result.filename })}</Span>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="compact">
      <WidgetHeader
        size="section"
        title={t("delete.title")}
        subtitle={t("delete.description")}
      />
      <FormAlertWidget field={{}} />
      {result?.id ? (
        <P>{t("delete.widget.done", { filename: result.filename })}</P>
      ) : (
        <>
          <P className="text-sm text-muted-foreground">
            {t("delete.widget.warning")}
          </P>
          {interactive && (
            <>
              <TextareaFieldWidget
                fieldName="reason"
                field={field.children.reason}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "delete.widget.confirm",
                  variant: "destructive",
                }}
              />
            </>
          )}
        </>
      )}
    </WidgetShell>
  );
}

/**
 * Custom Widget for Thread Report
 * Reason select + optional note + submit, with confirmation after reporting
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX } from "react";

import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function ThreadReportContainer({
  field,
}: CustomWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const messageId = useWidgetForm<typeof definition.POST>().watch("messageId");

  if (data?.reported) {
    return (
      <Div className="flex flex-col gap-4 p-4">
        <Div
          data-testid="thread-report-success"
          className="rounded-lg border border-success/30 bg-success/10 p-4 flex items-center gap-3"
        >
          <CheckCircle className="h-5 w-5 text-success shrink-0" />
          <Span className="text-sm font-medium text-success-foreground">
            {t("post.success.title")}
          </Span>
        </Div>
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-4 p-4">
      <Div className="flex flex-row gap-2">
        <NavigateButtonWidget field={children.backButton} />
        <SubmitButtonWidget<typeof definition.POST>
          field={children.submitButton}
        />
      </Div>

      <Div className="flex items-center gap-2 text-sm text-muted-foreground">
        <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
        <Span>{t(messageId ? "message.description" : "post.description")}</Span>
      </Div>

      <FormAlertWidget field={{}} />
      <SelectFieldWidget fieldName="reason" field={children.reason} />
      <TextareaFieldWidget fieldName="note" field={children.note} />
    </Div>
  );
}

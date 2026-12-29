"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Music } from "next-vibe/ui/components/icons/Music";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { formatCreditPrice } from "@/products/credit-money";

import type definition from "./definition";

interface DescribeAudioContainerProps {
  field: (typeof definition.POST)["fields"];
}

export function DescribeAudioContainer({
  field,
}: DescribeAudioContainerProps): JSX.Element {
  const children = field.children;
  const result = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();

  return (
    <Div className="flex flex-col gap-4 p-4">
      <Div className="flex items-center gap-2">
        <Div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Music className="h-3.5 w-3.5 text-primary" />
        </Div>
        <H2 className="border-0 pb-0 text-sm font-semibold">
          {t("post.title")}
        </H2>
      </Div>

      <FormAlertWidget field={{}} />
      <TextFieldWidget fieldName="fileUrl" field={children.fileUrl} />
      <TextareaFieldWidget fieldName="context" field={children.context} />
      <SubmitButtonWidget<typeof definition.POST>
        field={{
          text: "post.submitButton.label",
          loadingText: "post.submitButton.loadingText",
          icon: "music",
          variant: "primary",
          className: "w-full",
        }}
      />

      {result?.text && (
        <Div className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("post.response.text")}
          </Span>
          <Span className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {result.text}
          </Span>
          <Div className="flex items-center gap-2 flex-wrap">
            {result.model && (
              <Badge variant="secondary" className="text-xs">
                {result.model}
              </Badge>
            )}
            {result.creditCost !== undefined && (
              <Badge variant="outline" className="text-xs">
                {`${t("post.response.creditCost")}: ${formatCreditPrice(result.creditCost, locale)}`}
              </Badge>
            )}
          </Div>
        </Div>
      )}
    </Div>
  );
}

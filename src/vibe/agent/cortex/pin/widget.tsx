/**
 * Cortex Pin Widget (Web)
 * Make a memory file a rule in every chat, or stop that.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { PinOff } from "next-vibe/ui/components/icons/PinOff";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetLocale,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { CortexNav } from "../_shared/cortex-nav";
import { pinNote } from "../_shared/pin-note";
import { scopedTranslation } from "../i18n";
import { AskedFields } from "../preview/change-preview";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function CortexPinWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const children = field.children;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav path={value?.responsePath} actions={["list"]} />

      {!isDisabled && (
        <AskedFields change={null}>
          <Div className="flex flex-col gap-3 px-4">
            <TextFieldWidget fieldName="path" field={children.path} />
            <BooleanFieldWidget fieldName="pinned" field={children.pinned} />
            <FormAlertWidget field={{}} />
            <Div className="flex gap-2">
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "post.submitButton.label",
                  loadingText: "post.submitButton.loadingText",
                  icon: "pin",
                  variant: "primary",
                }}
              />
            </Div>
          </Div>
        </AskedFields>
      )}

      {value && (
        <Div className="mx-4 mb-4 flex flex-col gap-2 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
          <Div className="flex items-center gap-3">
            {value.responsePinned ? (
              <Pin className="h-4 w-4 shrink-0" />
            ) : (
              <PinOff className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <Span className="min-w-0 flex-1 truncate font-mono text-sm">
              {value.responsePath}
            </Span>
            {value.responsePinned ? (
              <Badge variant="outline" className="text-xs">
                {value.pinFits === false ? t("pin.badgeCut") : t("pin.badge")}
              </Badge>
            ) : null}
          </Div>
          {value.pinDetail ? (
            <Span className="text-xs text-muted-foreground">
              {pinNote(t, value.pinDetail)}
            </Span>
          ) : null}
        </Div>
      )}
    </Div>
  );
}

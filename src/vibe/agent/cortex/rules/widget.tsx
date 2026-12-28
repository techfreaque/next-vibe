/**
 * Cortex Rules Widget (Web)
 * Which rules the last message of a chat carried.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { CortexNav } from "../_shared/cortex-nav";
import { pinNote } from "../_shared/pin-note";
import { scopedTranslation as cortexTranslation } from "../i18n";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

export function CortexRulesWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: tCortex } = cortexTranslation.scopedT(useWidgetLocale());
  const isDisabled = useWidgetDisabled();

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav actions={["list"]} />
      {/* Opened for a chat, the chat is already chosen. */}
      {!isDisabled && !value?.fromRecord && (
        <Div className="flex flex-col gap-3 px-4">
          <TextFieldWidget
            fieldName="threadId"
            field={field.children.threadId}
          />
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.GET>
              field={{
                text: "get.submitButton.label",
                loadingText: "get.submitButton.loadingText",
                icon: "pin",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}
      {value ? (
        <Div className="mx-4 mb-4 flex flex-col gap-3">
          <Span className="text-sm text-muted-foreground">
            {value.changed
              ? t("get.state.changed")
              : value.rules.length === 0
                ? t("get.state.none")
                : value.fromRecord
                  ? t("get.state.sent")
                  : t("get.state.upcoming")}
          </Span>
          {value.rules.map((rule) => (
            <Div
              key={rule.path}
              className="flex flex-col gap-1 rounded-lg border border-border/60 bg-muted/20 px-4 py-3"
            >
              <Div className="flex flex-wrap items-center gap-2">
                <Pin className="h-4 w-4 shrink-0" />
                <Span className="min-w-0 flex-1 break-all font-mono text-sm">
                  {rule.path}
                </Span>
                {rule.changed ? (
                  <Badge variant="outline" className="text-xs">
                    {t("get.state.ruleChanged")}
                  </Badge>
                ) : null}
                {rule.fits ? null : (
                  <Badge variant="destructive" className="text-xs">
                    {tCortex("pin.badgeCut")}
                  </Badge>
                )}
              </Div>
              {rule.pinDetail ? (
                <Span className="text-xs text-muted-foreground">
                  {pinNote(tCortex, rule.pinDetail)}
                </Span>
              ) : null}
            </Div>
          ))}
        </Div>
      ) : null}
    </Div>
  );
}

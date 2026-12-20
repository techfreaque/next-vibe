/**
 * Cortex Protect Widget (Web)
 * Set AI write protection mode ("none" | "confirm" | "block") on a Cortex file or folder.
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { ShieldPlus } from "next-vibe/ui/components/icons/ShieldPlus";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";

import { CortexNav } from "../_shared/cortex-nav";
import { CortexProtectionMode } from "../enum";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function CortexProtectWidget({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const isDisabled = useWidgetDisabled();
  const children = field.children;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav path={value?.responsePath} actions={["list"]} />

      {!isDisabled && (
        <Div className="flex flex-col gap-3 px-4">
          <TextFieldWidget fieldName="path" field={children.path} />
          <SelectFieldWidget
            fieldName="protectionMode"
            field={children.protectionMode}
          />
          <FormAlertWidget field={{}} />
          <Div className="flex gap-2">
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "post.submitButton.label",
                loadingText: "post.submitButton.loadingText",
                icon: "shield",
                variant: "primary",
              }}
            />
          </Div>
        </Div>
      )}

      {value && (
        <Div className="mx-4 mb-4 flex items-center gap-3 rounded-lg border border-border/60 bg-muted/20 px-4 py-3">
          {value.responseProtectionMode === CortexProtectionMode.BLOCK ? (
            <Lock className="h-4 w-4 text-destructive shrink-0" />
          ) : value.responseProtectionMode === CortexProtectionMode.CONFIRM ? (
            <ShieldPlus className="h-4 w-4 text-amber-500 shrink-0" />
          ) : (
            <Shield className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
          <Span className="text-sm font-mono truncate flex-1">
            {value.responsePath}
          </Span>
          <Badge variant="outline" className="text-xs">
            {value.responseProtectionMode === CortexProtectionMode.BLOCK
              ? t("post.modes.block")
              : value.responseProtectionMode === CortexProtectionMode.CONFIRM
                ? t("post.modes.confirm")
                : t("post.modes.none")}
          </Badge>
        </Div>
      )}
    </Div>
  );
}

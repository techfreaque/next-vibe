/**
 * Cortex Preview Widget (Web + native)
 * Pick a change, see what it would do.
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CortexNav } from "../_shared/cortex-nav";
import { ChangePreviewResult } from "./change-preview";
import type definition from "./definition";

export function CortexPreviewWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const disabled = useWidgetDisabled();
  const change = form?.watch("change") ?? "edit";
  return (
    <Div className="flex flex-col gap-4">
      <CortexNav path={value?.responsePath} actions={["list", "read"]} />
      {disabled ? null : (
        <Div className="mx-4 flex flex-col gap-3 rounded-lg border bg-card p-4">
          <SelectFieldWidget fieldName="change" field={children.change} />
          <TextFieldWidget fieldName="path" field={children.path} />
          {change === "move" ? (
            <TextFieldWidget fieldName="to" field={children.to} />
          ) : null}
          {change === "write" ? (
            <TextareaFieldWidget fieldName="content" field={children.content} />
          ) : null}
          {change === "delete" ? (
            <BooleanFieldWidget
              fieldName="recursive"
              field={children.recursive}
            />
          ) : null}
          {change === "edit" ? (
            <>
              <TextFieldWidget fieldName="find" field={children.find} />
              <TextFieldWidget fieldName="replace" field={children.replace} />
              <NumberFieldWidget
                fieldName="startLine"
                field={children.startLine}
              />
              <NumberFieldWidget fieldName="endLine" field={children.endLine} />
              <TextareaFieldWidget
                fieldName="newContent"
                field={children.newContent}
              />
            </>
          ) : null}
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.submit", icon: "eye", variant: "primary" }}
          />
        </Div>
      )}
      {value ? (
        <Div className="px-4 pb-4" title={t("post.titleShort")}>
          <ChangePreviewResult
            change={change}
            to={form?.watch("to")}
            result={value}
          />
        </Div>
      ) : null}
    </Div>
  );
}

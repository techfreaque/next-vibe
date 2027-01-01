/**
 * Email Field Widget - Platform-agnostic React implementation
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { Input } from "next-vibe/ui/components/input";
import { type JSX, useState } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import { scopedTranslation as sharedTranslation } from "../../../../core/i18n/shared";
import { cn } from "../../../_shared/cn";
import type { ReactFormFieldProps } from "../../../_shared/react-types";
import type { StringWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import {
  useWidgetContext,
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
} from "../../../_shared/use-widget-context";
import { scopedTranslation as unifiedInterfaceScopedTranslation } from "../../../hooks/i18n";
import { getTheme } from "../_shared/constants";
import { FieldFrame } from "../_shared/field-frame";
import { useInputKindNote } from "../_shared/input-kind-note";
import { renderPrefillDisplay } from "../_shared/prefill";
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import type { EmailFieldWidgetConfig } from "./types";

export function EmailFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
  autoComplete = "email",
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  EmailFieldWidgetConfig<TKey, TSchema, TUsage>
> & { autoComplete?: "email" | "username" }): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  const theme = getTheme(field.theme);
  const noteOf = useInputKindNote(fieldName);
  // What the browser refused: the message goes once the value changes.
  const [refused, setRefused] = useState<string>();

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const isRequired = !field.schema.isOptional();

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field: formField, fieldState }) => {
        const validationState = getFieldValidationState(
          formField.value,
          fieldState.error,
          isRequired,
        );
        const styleClassName = getFieldStyleClassName(validationState, theme);
        const note = noteOf(String(formField.value ?? ""), fieldState);

        return (
          <FieldFrame
            label={field.label ? tField(field.label) : undefined}
            description={
              field.description ? tField(field.description) : undefined
            }
            required={isRequired}
            theme={theme}
            styles={styleClassName}
            className={field.className}
            validationMessage={
              refused !== undefined && refused === formField.value
                ? sharedTranslation.scopedT(locale).t("validation.invalidEmail")
                : note.error
            }
            hint={note.hint}
            t={tField}
          >
            {(accessibility) =>
              field.prefillDisplay && formField.value && !fieldState.isDirty ? (
                renderPrefillDisplay(
                  formField.value,
                  field.label,
                  field.prefillDisplay,
                  tField,
                )
              ) : (
                <Input
                  {...accessibility}
                  ref={formField.ref}
                  type="email"
                  autoComplete={autoComplete}
                  value={String(formField.value ?? "")}
                  onChange={(e) => formField.onChange(e.target.value)}
                  onBlur={formField.onBlur}
                  onInvalid={() => {
                    setRefused(formField.value);
                    form.setFocus(fieldName);
                  }}
                  placeholder={
                    field.placeholder ? tField(field.placeholder) : undefined
                  }
                  disabled={isDisabled || field.disabled || field.readonly}
                  className={cn(styleClassName.inputClassName, "h-10")}
                  name={formField.name}
                />
              )
            }
          </FieldFrame>
        );
      }}
    />
  );
}

export default EmailFieldWidget;

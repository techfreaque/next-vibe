/**
 * Textarea Field Widget - Platform-agnostic React implementation
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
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
import {
  FieldValue,
  type FieldValueSource,
  useFieldReadRole,
} from "../_shared/field-value";
import { renderPrefillDisplay } from "../_shared/prefill";
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import { extractStringSchemaMaxLength } from "./max-length";
import type { TextareaFieldWidgetConfig } from "./types";

export function TextareaFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  TextareaFieldWidgetConfig<TKey, TSchema, TUsage>
> & { field: FieldValueSource }): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();
  const readRole = useFieldReadRole(field.usage);

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  const theme = getTheme(field.theme);

  const label = field.label ? tField(field.label) : undefined;

  if (readRole) {
    return (
      <FieldValue field={field} label={label} className={field.className} />
    );
  }

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const isRequired = !field.schema.isOptional();
  const maxLength =
    field.softMaxLength ??
    field.maxLength ??
    extractStringSchemaMaxLength(field.schema);

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field: formField, fieldState }) => {
        const value: string =
          typeof formField.value === "string" ? formField.value : "";
        const charCount = value.length;
        const isOverLimit = maxLength !== undefined && charCount > maxLength;
        const validationState = getFieldValidationState(
          formField.value,
          fieldState.error,
          isRequired,
        );
        const styleClassName = getFieldStyleClassName(validationState, theme);

        return (
          <FieldFrame
            label={label}
            description={
              field.description ? tField(field.description) : undefined
            }
            required={isRequired}
            theme={theme}
            styles={styleClassName}
            className={field.className}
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
                <Div className="flex flex-col gap-1">
                  <Textarea
                    {...accessibility}
                    ref={formField.ref}
                    name={formField.name}
                    value={value}
                    onChange={(e) => formField.onChange(e.target.value)}
                    onBlur={formField.onBlur}
                    className={cn(
                      styleClassName.inputClassName,
                      "min-h-20 resize-none",
                    )}
                    placeholder={
                      field.placeholder ? tField(field.placeholder) : undefined
                    }
                    rows={field.rows || 3}
                    maxLength={field.maxLength}
                    disabled={isDisabled || field.disabled || field.readonly}
                  />
                  {maxLength !== undefined && (
                    <Div className="flex justify-end">
                      <Span
                        className={cn(
                          "text-xs tabular-nums",
                          isOverLimit
                            ? "font-medium text-destructive"
                            : "text-muted-foreground",
                        )}
                      >
                        {`${String(charCount)} / ${String(maxLength)}`}
                      </Span>
                    </Div>
                  )}
                </Div>
              )
            }
          </FieldFrame>
        );
      }}
    />
  );
}

export default TextareaFieldWidget;

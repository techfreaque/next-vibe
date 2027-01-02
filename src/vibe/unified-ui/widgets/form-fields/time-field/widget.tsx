/**
 * Time Field Widget - Platform-agnostic React implementation
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { Input } from "next-vibe/ui/components/input";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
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
import { renderPrefillDisplay } from "../_shared/prefill";
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import type { TimeFieldWidgetConfig } from "./types";

export function TimeFieldWidget<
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
  TimeFieldWidgetConfig<TKey, TSchema, TUsage>
>): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const theme = getTheme(field.theme);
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
        const styles = getFieldStyleClassName(validationState, theme);

        return (
          <FieldFrame
            label={field.label ? tField(field.label) : undefined}
            description={
              field.description ? tField(field.description) : undefined
            }
            required={isRequired}
            theme={theme}
            styles={styles}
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
                <Input
                  {...accessibility}
                  type="time"
                  value={String(formField.value ?? "")}
                  onChange={(e) => formField.onChange(e.target.value)}
                  onBlur={formField.onBlur}
                  min={field.minTime}
                  max={field.maxTime}
                  step={field.step}
                  disabled={isDisabled || field.disabled || field.readonly}
                  className={styles.inputClassName}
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

export default TimeFieldWidget;

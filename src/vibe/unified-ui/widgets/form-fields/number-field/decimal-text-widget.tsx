"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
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
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import { scopedTranslation as fieldTranslation } from "../i18n";
import type { TextFieldWidgetConfig } from "../text-field/types";
import { DecimalInput } from "./decimal-input";
import { decimalTextValue } from "./decimal-text";

/**
 * A number stored as exact text ("1240.50"). People type it the way they
 * write it ("1,240.50", "1.240,50"); the form keeps the plain exact text.
 */
export function DecimalTextFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
  presentation = "money",
  suffix,
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  TextFieldWidgetConfig<TKey, TSchema, TUsage>
> & {
  presentation?: "money" | "quantity" | "percent-points";
  /** Currency code for a money field. */
  suffix?: string;
}): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();
  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);
  const { t: fieldT } = fieldTranslation.scopedT(locale);

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const theme = getTheme(field.theme);
  const label = field.label ? tField(field.label) : undefined;
  const isRequired = !field.schema.isOptional();
  const cleared = field.schema.isNullable() ? null : undefined;

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field: formField, fieldState }) => {
        const value = decimalTextValue(formField.value);
        const styleClassName = getFieldStyleClassName(
          getFieldValidationState(
            formField.value,
            fieldState.error,
            isRequired,
          ),
          theme,
        );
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
            persistentHelp
            validationMessage={
              Number.isNaN(value) && presentation !== "percent-points"
                ? fieldT("numberFormat", {
                    example: new Intl.NumberFormat(
                      stableIntlLocale(locale),
                    ).format(12_345.6),
                  })
                : undefined
            }
            t={tField}
          >
            {(accessibility) => (
              <DecimalInput
                {...accessibility}
                ref={formField.ref}
                name={formField.name}
                aria-label={label}
                locale={locale}
                presentation={presentation}
                currency={presentation === "money" ? suffix : undefined}
                suffix={suffix}
                value={value}
                onChange={(next) => formField.onChange(String(next))}
                onClear={() => formField.onChange(cleared)}
                onBlur={formField.onBlur}
                disabled={isDisabled || field.disabled || field.readonly}
                className={cn(styleClassName.inputClassName, "tabular-nums")}
              />
            )}
          </FieldFrame>
        );
      }}
    />
  );
}

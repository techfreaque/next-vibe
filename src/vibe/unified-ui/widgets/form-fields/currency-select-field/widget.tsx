/**
 * Currency Select Field Widget - Platform-agnostic React implementation
 */

"use client";

import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import { cn } from "../../../_shared/cn";
import type { ReactFormFieldProps } from "../../../_shared/react-types";
import type { StringWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
} from "../../../_shared/use-widget-context";
import { scopedTranslation as unifiedInterfaceScopedTranslation } from "../../../hooks/i18n";
import { getTheme } from "../_shared/constants";
import { FieldFrame } from "../_shared/field-frame";
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import { scopedTranslation as fieldTranslation } from "../i18n";
import { currencyChoices } from "./currencies";
import type { CurrencySelectFieldWidgetConfig } from "./types";

/** Radix selects need a value for "nothing chosen". */
const EMPTY = "none";

export function CurrencySelectFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends StringWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
  emptyIsCompanyCurrency = false,
  onValueChange,
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  CurrencySelectFieldWidgetConfig<TKey, TSchema, TUsage>
> & {
  /** Nothing chosen means the company's own currency, and the field says so. */
  emptyIsCompanyCurrency?: boolean;
  onValueChange?: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<TEndpoint>();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const theme = getTheme(field.theme);
  const isRequired = !field.schema.isOptional();
  // An edit form must be able to say "empty it": undefined means unchanged.
  const cleared = field.schema.isNullable() ? null : undefined;
  const emptyLabel = emptyIsCompanyCurrency
    ? fieldTranslation.scopedT(locale).t("companyCurrency")
    : field.placeholder
      ? t(field.placeholder)
      : undefined;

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

        return (
          <FieldFrame
            label={field.label ? t(field.label) : undefined}
            description={field.description ? t(field.description) : undefined}
            required={isRequired}
            theme={theme}
            styles={styleClassName}
            className={field.className}
            t={t}
          >
            {(accessibility) => (
              <Select
                onValueChange={(value) => {
                  const next = value === EMPTY ? cleared : value;
                  if (next !== formField.value) {
                    formField.onChange(next);
                    onValueChange?.();
                  }
                }}
                value={
                  formField.value !== undefined && formField.value !== null
                    ? String(formField.value)
                    : ""
                }
                disabled={isDisabled || field.disabled || field.readonly}
                name={formField.name}
              >
                <SelectTrigger
                  {...accessibility}
                  className={cn(styleClassName.inputClassName, "h-10")}
                >
                  <SelectValue placeholder={emptyLabel} />
                </SelectTrigger>
                <SelectContent>
                  {!isRequired && (
                    <SelectItem value={EMPTY}>{emptyLabel ?? "-"}</SelectItem>
                  )}
                  {currencyChoices(
                    field.schema,
                    typeof formField.value === "string"
                      ? formField.value
                      : undefined,
                    locale,
                  ).map((currency) => (
                    <SelectItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FieldFrame>
        );
      }}
    />
  );
}

export default CurrencySelectFieldWidget;

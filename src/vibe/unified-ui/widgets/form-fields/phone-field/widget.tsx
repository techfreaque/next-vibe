/**
 * Phone Field Widget - Platform-agnostic React implementation
 * Phone number input with country code selection
 */

"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Info } from "next-vibe/ui/components/icons/Info";
import { PhoneField } from "next-vibe/ui/components/phone-field";
import { Span } from "next-vibe/ui/components/span";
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
import { FieldInfoTooltip } from "../_shared/field-info-tooltip";
import { renderPrefillDisplay } from "../_shared/prefill";
import { getFieldStyleClassName } from "../_shared/styling";
import { useInputKind } from "../_shared/use-input-kind";
import { getFieldValidationState } from "../_shared/validation";
import type { PhoneFieldWidgetConfig } from "./types";

export function PhoneFieldWidget<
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
  PhoneFieldWidgetConfig<TKey, TSchema, TUsage>
>): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);
  const { noteOf, wordsOf } = useInputKind(fieldName);

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const theme = getTheme(field.theme);
  const descriptionStyle = theme.descriptionStyle;
  const isRequired = !field.schema.isOptional();

  const phonePlaceholder =
    field.placeholder !== undefined
      ? wordsOf({ placeholder: tField(field.placeholder) }).placeholder
      : widgetT("widgets.formFields.common.enterPhoneNumber");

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
        const { style } = theme;
        const note = noteOf(String(formField.value ?? ""), fieldState);

        return (
          <FormItem
            className={cn(styleClassName.containerClassName, field.className)}
          >
            <Div className="flex flex-col gap-1">
              <Div className="flex flex-row items-center gap-1.5">
                <FormLabel
                  className={cn(
                    styleClassName.labelClassName,
                    "flex items-center gap-1.5",
                  )}
                >
                  <Span>{field.label && tField(field.label)}</Span>
                  {field.label && style === "asterisk" && isRequired && (
                    <Span className="text-info font-bold">*</Span>
                  )}
                </FormLabel>
                {field.description && descriptionStyle === "tooltip" && (
                  <FieldInfoTooltip
                    text={tField(field.description)}
                    label={field.label ? tField(field.label) : undefined}
                  />
                )}
                {style === "badge" && isRequired && (
                  <Badge
                    variant="secondary"
                    className="text-xs px-2 py-0.5 bg-info/10 text-info border-info/20"
                  >
                    {widgetT("widgets.formFields.common.required")}
                  </Badge>
                )}
              </Div>
              {field.description && descriptionStyle === "inline" && (
                <Div className={styleClassName.inlineDescriptionClassName}>
                  <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                  <Span>{tField(field.description)}</Span>
                </Div>
              )}
            </Div>

            <FormControl>
              {field.prefillDisplay &&
              formField.value &&
              !fieldState.isDirty ? (
                renderPrefillDisplay(
                  formField.value,
                  field.label,
                  field.prefillDisplay,
                  tField,
                )
              ) : (
                <PhoneField
                  value={String(formField.value ?? "")}
                  onChange={(value) => formField.onChange(value)}
                  onBlur={formField.onBlur}
                  placeholder={phonePlaceholder}
                  defaultCountry={field.defaultCountry ?? "GLOBAL"}
                  preferredCountries={field.preferredCountries ?? ["GLOBAL"]}
                  disabled={isDisabled || field.disabled || field.readonly}
                  className={styleClassName.inputClassName}
                  name={formField.name}
                  label={field.label && tField(field.label)}
                />
              )}
            </FormControl>

            {!fieldState.error && (note.error || note.hint) && (
              <Span
                className={cn(
                  "text-sm",
                  note.error ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {note.error ?? note.hint}
              </Span>
            )}

            {fieldState.error && (
              <Div className={styleClassName.errorClassName}>
                <AlertCircle className="h-4 w-4" />
                <FormMessage t={tField} />
              </Div>
            )}
          </FormItem>
        );
      }}
    />
  );
}

export default PhoneFieldWidget;

/**
 * Language Select Field Widget - Platform-agnostic React implementation
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { X } from "next-vibe/ui/components/icons/X";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import type { JSX } from "react";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../../../core/i18n/core/config";
import { stableIntlLocale } from "../../../../core/i18n/core/language-utils";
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
import type { LanguageSelectFieldWidgetConfig } from "./types";

const LANGUAGE_CODES = [
  "en",
  "de",
  "pl",
  "es",
  "fr",
  "it",
  "pt",
  "sk",
  "hi",
  "id",
  "zh",
  "ja",
  "ko",
];

/** Languages by name in the reader's language; a saved other code stays. */
function languageOptions(
  locale: CountryLanguage,
  current: string,
): { value: string; label: string }[] {
  const names = new Intl.DisplayNames([stableIntlLocale(locale)], {
    type: "language",
  });
  const codes =
    current === "" || LANGUAGE_CODES.includes(current)
      ? LANGUAGE_CODES
      : [...LANGUAGE_CODES, current];
  return codes
    .map((value) => ({
      value,
      label: /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/iu.test(value)
        ? (names.of(value) ?? value)
        : value,
    }))
    .toSorted((a, b) => a.label.localeCompare(b.label));
}

export function LanguageSelectFieldWidget<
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
  LanguageSelectFieldWidgetConfig<TKey, TSchema, TUsage>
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
  const canClear = !isRequired && field.schema.safeParse("").success;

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
        const current =
          typeof formField.value === "string" ? formField.value : "";
        const options = languageOptions(locale, current);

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
            t={tField}
          >
            {(accessibility) => (
              <Div className="flex items-center gap-2">
                <Div className="min-w-0 flex-1">
                  <Select
                    onValueChange={(value) => formField.onChange(value)}
                    value={current}
                    disabled={isDisabled || field.disabled || field.readonly}
                    name={formField.name}
                  >
                    <SelectTrigger
                      {...accessibility}
                      className={cn(styleClassName.inputClassName, "h-10")}
                    >
                      <SelectValue
                        placeholder={
                          field.placeholder
                            ? tField(field.placeholder)
                            : undefined
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((language) => (
                        <SelectItem key={language.value} value={language.value}>
                          {language.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Div>
                {canClear && current && field.label && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={isDisabled || field.disabled || field.readonly}
                    aria-label={widgetT(
                      "widgets.formFields.entityPicker.clear",
                      {
                        label: tField(field.label),
                      },
                    )}
                    onClick={() => formField.onChange("")}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </Div>
            )}
          </FieldFrame>
        );
      }}
    />
  );
}

export default LanguageSelectFieldWidget;

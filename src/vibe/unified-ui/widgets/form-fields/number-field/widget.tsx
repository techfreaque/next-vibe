/**
 * Number Field Widget - Platform-agnostic React implementation
 * Handles NUMBER and INT field types
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { type JSX, useContext } from "react";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import { cn } from "../../../_shared/cn";
import { moneyNumberFormat } from "../../../_shared/format-money";
import type { ReactFormFieldProps } from "../../../_shared/react-types";
import type { NumberWidgetSchema } from "../../../_shared/schema-constraints";
import type { FieldUsageConfig } from "../../../_shared/types";
import {
  useWidgetContext,
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
} from "../../../_shared/use-widget-context";
import { scopedTranslation as unifiedInterfaceScopedTranslation } from "../../../hooks/i18n";
import { getTheme } from "../_shared/constants";
import { CompactFieldHelpContext } from "../_shared/description-style";
import { FieldFrame } from "../_shared/field-frame";
import {
  FieldValue,
  type FieldValueSource,
  useFieldReadRole,
} from "../_shared/field-value";
import { renderPrefillDisplay } from "../_shared/prefill";
import { getFieldStyleClassName } from "../_shared/styling";
import { getFieldValidationState } from "../_shared/validation";
import { scopedTranslation as fieldTranslation } from "../i18n";
import { DecimalInput } from "./decimal-input";
import {
  type DecimalPresentation,
  isPercentPresentation,
} from "./decimal-value";
import type { NumberFieldWidgetConfig } from "./types";

const zodTypeSchema = z.custom<z.ZodType>((val) => val instanceof z.ZodType);

/** Read constraints on the number inside optional, nullable and default field schemas. */
function numberSchema(schema: z.ZodType | undefined): z.ZodNumber | undefined {
  let current = schema;
  for (let depth = 0; depth < 6 && current; depth++) {
    if (current instanceof z.ZodNumber) {
      return current;
    }
    const parsedInner = zodTypeSchema.safeParse(
      Reflect.get(current.def, "innerType"),
    );
    current = parsedInner.success ? parsedInner.data : undefined;
  }
  return undefined;
}

/**
 * `z.number().int()` reports the safe-integer range as its bounds: that is no
 * real limit, and an empty stepper must not start at -9007199254740991.
 */
function isRealBound(bound: number): boolean {
  return Number.isFinite(bound) && Math.abs(bound) < Number.MAX_SAFE_INTEGER;
}

export function NumberFieldWidget<
  TEndpoint extends CreateApiEndpointAny,
  TKey extends (TEndpoint extends CreateApiEndpointAny
    ? TEndpoint["scopedTranslation"]["ScopedTranslationKey"]
    : never),
  TSchema extends NumberWidgetSchema,
  TUsage extends FieldUsageConfig,
>({
  field,
  fieldName,
  presentation: chosenPresentation,
  currency,
}: ReactFormFieldProps<
  TEndpoint,
  TUsage,
  NumberFieldWidgetConfig<TKey, TSchema, TUsage>
> & {
  field: FieldValueSource;
  presentation?: DecimalPresentation;
  currency?: string | null;
}): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();
  const readRole = useFieldReadRole(field.usage);

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);
  const { t: fieldT } = fieldTranslation.scopedT(locale);

  // Business forms type their numbers; the +/- stepper is for settings.
  const inAdminForm = useContext(CompactFieldHelpContext) === "informative";
  const presentation =
    chosenPresentation ??
    field.presentation ??
    (inAdminForm ? "quantity" : undefined);
  const percent = isPercentPresentation(presentation);
  const unit =
    currency && /^[a-z]{3}$/iu.test(currency)
      ? moneyNumberFormat(currency, locale)
          .formatToParts(0)
          .find(({ type }) => type === "currency")?.value
      : (currency ?? undefined);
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
  // An explicit field config wins; otherwise fall back to what the schema
  // already declares, so `.min(1)` clamps the stepper without being restated.
  const numeric = numberSchema(field.schema);
  const lowerBound = numeric?.minValue;
  const upperBound = numeric?.maxValue;
  const effectiveMin =
    field.min ??
    (typeof lowerBound === "number" && isRealBound(lowerBound)
      ? lowerBound
      : undefined);
  const effectiveMax =
    field.max ??
    (typeof upperBound === "number" && isRealBound(upperBound)
      ? upperBound
      : undefined);
  const allowDecimals = numeric?.isInt === false;
  // An edit form must be able to say "empty it": undefined means unchanged.
  const cleared = field.schema.isNullable() ? null : undefined;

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
        const validationMessage =
          presentation &&
          !percent &&
          (fieldState.isTouched || fieldState.invalid) &&
          Number.isNaN(formField.value)
            ? fieldT("numberFormat", {
                example: new Intl.NumberFormat(stableIntlLocale(locale)).format(
                  12_345.6,
                ),
              })
            : undefined;

        return (
          <FieldFrame
            label={label}
            description={
              presentation === "percent" || (percent && !field.description)
                ? fieldT("percentEntry")
                : field.description
                  ? tField(field.description)
                  : undefined
            }
            required={isRequired}
            theme={theme}
            styles={styleClassName}
            className={field.className}
            persistentHelp={presentation !== undefined}
            validationMessage={validationMessage}
            t={tField}
          >
            {(accessibility) =>
              field.prefillDisplay &&
              formField.value !== null &&
              formField.value !== undefined &&
              !fieldState.isDirty ? (
                renderPrefillDisplay(
                  formField.value,
                  field.label,
                  field.prefillDisplay,
                  tField,
                )
              ) : presentation ? (
                <DecimalInput
                  {...accessibility}
                  ref={formField.ref}
                  name={formField.name}
                  aria-label={field.label && tField(field.label)}
                  locale={locale}
                  presentation={presentation}
                  currency={currency}
                  suffix={unit}
                  value={formField.value}
                  onChange={formField.onChange}
                  onClear={() => formField.onChange(cleared)}
                  onBlur={formField.onBlur}
                  disabled={isDisabled || field.disabled || field.readonly}
                  className={cn(styleClassName.inputClassName, "tabular-nums")}
                />
              ) : (
                <NumberInput
                  {...accessibility}
                  ref={formField.ref}
                  aria-label={field.label && tField(field.label)}
                  locale={locale}
                  name={formField.name}
                  // Empty stays empty: no 0 or min prefill, nothing sent.
                  value={
                    typeof formField.value === "number"
                      ? formField.value
                      : undefined
                  }
                  onChange={(value) => formField.onChange(value)}
                  onClear={() => formField.onChange(cleared)}
                  onBlur={formField.onBlur}
                  min={effectiveMin}
                  max={effectiveMax}
                  step={field.step}
                  allowDecimals={allowDecimals}
                  disabled={isDisabled || field.disabled || field.readonly}
                  className={styleClassName.inputClassName}
                />
              )
            }
          </FieldFrame>
        );
      }}
    />
  );
}

export default NumberFieldWidget;

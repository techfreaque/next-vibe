/**
 * File Field Widget - Platform-agnostic React implementation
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
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, useState } from "react";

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
import { getFieldValidationState } from "../_shared/validation";
import type { FileFieldWidgetConfig } from "./types";

export function FileFieldWidget<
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
  FileFieldWidgetConfig<TKey, TSchema, TUsage>
>): JSX.Element {
  const { t: tField } = useWidgetContext();
  const locale = useWidgetLocale();
  const form = useWidgetForm();
  const isDisabled = useWidgetDisabled();
  const [chosen, setChosen] = useState<readonly string[]>([]);

  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  if (!form || !fieldName) {
    return <Div>{widgetT("widgets.formField.requiresContext")}</Div>;
  }
  const theme = getTheme(field.theme);
  const descriptionStyle = theme.descriptionStyle;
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
        const { style } = theme;

        return (
          <FormItem
            className={cn(
              styleClassName.containerClassName,
              "min-w-0 space-y-0 gap-1.5",
              field.className,
            )}
          >
            <Div className="flex flex-col gap-1">
              <Div className="flex min-h-6 flex-row items-center gap-1.5">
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
                  {field.description && descriptionStyle === "tooltip" && (
                    <FieldInfoTooltip
                      text={tField(field.description)}
                      label={field.label ? tField(field.label) : undefined}
                    />
                  )}
                </FormLabel>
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

            {field.prefillDisplay && formField.value && !fieldState.isDirty ? (
              <FormControl>
                {renderPrefillDisplay(
                  formField.value,
                  field.label,
                  field.prefillDisplay,
                  tField,
                )}
              </FormControl>
            ) : (
              // The browser writes its own button in its own language, so the
              // real input lies invisible on top: click, drop and keyboard stay.
              <Div
                className={cn(
                  styleClassName.inputClassName,
                  "relative flex h-10 min-w-0 items-center gap-2 rounded-md border bg-background px-3 text-sm shadow-xs focus-within:ring-2 focus-within:ring-ring",
                  (isDisabled || field.disabled || field.readonly) &&
                    "opacity-50",
                )}
              >
                <Upload className="size-4 shrink-0 text-muted-foreground" />
                <Span
                  className={cn(
                    "block min-w-0 truncate",
                    !formField.value && "text-muted-foreground",
                  )}
                >
                  {formField.value && chosen.length > 0
                    ? chosen.join(", ")
                    : widgetT("widgets.formFields.common.chooseFile")}
                </Span>
                <FormControl>
                  <Input
                    ref={formField.ref}
                    type="file"
                    onChange={(e) => {
                      setChosen(
                        [...(e.target.files ?? [])].map(({ name }) => name),
                      );
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.addEventListener("load", (): void => {
                          const base64 =
                            typeof reader.result === "string"
                              ? reader.result.split(",")[1]
                              : undefined;
                          formField.onChange(base64);
                        });
                        reader.readAsDataURL(file);
                      } else {
                        formField.onChange(null);
                      }
                    }}
                    onBlur={formField.onBlur}
                    accept={field.accept}
                    multiple={field.multiple}
                    disabled={isDisabled || field.disabled || field.readonly}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    name={formField.name}
                  />
                </FormControl>
              </Div>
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

export default FileFieldWidget;

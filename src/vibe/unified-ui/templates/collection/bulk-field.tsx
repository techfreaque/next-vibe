"use client";

import { FormField } from "next-vibe/ui/components/form/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import type { JSX } from "react";

import { FieldDataType, WidgetType } from "../../../core/definition/enums";
import {
  type ExtractedField,
  withValueNonStrict,
} from "../../_shared/field-helpers";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
} from "../../_shared/use-widget-context";
import { LazyWidgetRenderer } from "../../renderers/web/LazyWidgetRenderer";
import { getTheme } from "../../widgets/form-fields/_shared/constants";
import { FieldFrame } from "../../widgets/form-fields/_shared/field-frame";
import { getFieldStyleClassName } from "../../widgets/form-fields/_shared/styling";
import { getFieldValidationState } from "../../widgets/form-fields/_shared/validation";
import { scopedTranslation } from "./i18n";

const YES = "yes";
const NO = "no";
const KEEP = "keep";

/**
 * One value for many records. A tick cannot say "leave it as it is", so a
 * yes/no field is a choice here and stays empty until someone decides.
 */
export function BulkFieldInput({
  name,
  field,
  optional = false,
}: {
  name: string;
  field: ExtractedField<string>;
  /** Several fields stand side by side: an empty one changes nothing. */
  optional?: boolean;
}): JSX.Element {
  const { t: tField } = useWidgetContext();
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const form = useWidgetForm();
  if (
    !form ||
    field.type !== WidgetType.FORM_FIELD ||
    field.fieldType !== FieldDataType.BOOLEAN
  ) {
    return (
      <LazyWidgetRenderer
        fieldName={name}
        field={withValueNonStrict(field, undefined, null)}
      />
    );
  }
  const theme = getTheme(undefined);
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field: input, fieldState }) => (
        <FieldFrame
          label={field.label ? tField(field.label) : undefined}
          description={
            field.description ? tField(field.description) : undefined
          }
          required={!optional}
          theme={theme}
          styles={getFieldStyleClassName(
            getFieldValidationState(input.value, fieldState.error, !optional),
            theme,
          )}
          t={tField}
        >
          {(accessibility) => (
            <Select
              value={
                typeof input.value === "boolean"
                  ? input.value
                    ? YES
                    : NO
                  : optional
                    ? KEEP
                    : undefined
              }
              onValueChange={(value: string) =>
                input.onChange(value === KEEP ? undefined : value === YES)
              }
            >
              <SelectTrigger {...accessibility}>
                <SelectValue placeholder={t("bulkEditYesNo")} />
              </SelectTrigger>
              <SelectContent>
                {optional && (
                  <SelectItem value={KEEP}>{t("bulkEditKeep")}</SelectItem>
                )}
                <SelectItem value={YES}>{t("yes")}</SelectItem>
                <SelectItem value={NO}>{t("no")}</SelectItem>
              </SelectContent>
            </Select>
          )}
        </FieldFrame>
      )}
    />
  );
}

"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  type TermLineDraft,
  TermLinesEditor,
  termLinesSum,
  TermsFormPage,
} from "../../form-page";
import type definition from "./definition";

export function PaymentTermsUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const lines: TermLineDraft[] = form?.watch("lines") ?? [];
  const setLines = (next: TermLineDraft[]): void => {
    form?.setValue(
      "lines",
      next.map((line) => ({ ...line, endOfMonth: line.endOfMonth ?? false })),
      { shouldDirty: true },
    );
  };

  return (
    <TermsFormPage
      title={t("update.title")}
      description={t("update.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.term !== undefined}
      doneTitle={t("update.success.title")}
      doneMessage={t("update.success.description")}
    >
      <Div className="flex flex-col gap-4">
        <TextFieldWidget
          fieldName="name"
          field={withValue(field.children.name, undefined, null)}
        />
        {lines.length > 0 && (
          <TermLinesEditor
            lines={lines}
            onChange={setLines}
            locale={locale}
            labels={{
              title: t("fields.lines.label"),
              hint: t("fields.lines.description"),
              percent: t("fields.percent.label"),
              days: t("fields.days.label"),
              endOfMonth: t("fields.endOfMonth.label"),
              discountPercent: t("fields.discountPercent.label"),
              discountDays: t("fields.discountDays.label"),
              add: t("lineEditor.add"),
              remove: t("lineEditor.remove"),
              total: t("lineEditor.total", { percent: termLinesSum(lines) }),
            }}
          />
        )}
        <TextareaFieldWidget
          fieldName="note"
          field={withValue(field.children.note, undefined, null)}
        />
      </Div>
    </TermsFormPage>
  );
}

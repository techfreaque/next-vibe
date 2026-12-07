"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  NEW_TERM_LINE,
  type TermLineDraft,
  TermLinesEditor,
  termLinesSum,
  TermsFormPage,
} from "../form-page";
import type definition from "./definition";

export function PaymentTermsCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const watched = form?.watch("lines");
  const lines: TermLineDraft[] = watched?.length ? watched : [NEW_TERM_LINE];
  const setLines = (next: TermLineDraft[]): void => {
    form?.setValue(
      "lines",
      next.map((line) => ({ ...line, endOfMonth: line.endOfMonth ?? false })),
      { shouldDirty: true },
    );
  };

  return (
    <TermsFormPage
      title={t("create.title")}
      description={t("create.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.create" }}
        />
      }
      done={data?.term !== undefined}
      doneTitle={t("create.success.title")}
      doneMessage={t("create.success.description")}
    >
      <Div className="flex flex-col gap-4">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <TextFieldWidget fieldName="name" field={field.children.name} />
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
        <TextareaFieldWidget
          fieldName="note"
          field={withValue(field.children.note, undefined, null)}
        />
      </Div>
    </TermsFormPage>
  );
}

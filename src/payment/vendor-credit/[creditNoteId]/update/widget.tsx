"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { useVendorCredit, VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

export function VendorCreditUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const creditNoteId = form?.watch("creditNoteId") ?? "";
  const { note } = useVendorCredit(creditNoteId);

  // Open the form with the saved values.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!note || !form || filledFor.current === note.id) {
      return;
    }
    filledFor.current = note.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("creditNoteNumber", note.creditNoteNumber, opts);
    form.setValue("issueDate", note.issueDate, opts);
    form.setValue(
      "supplierVatNumber",
      note.supplierVatNumber ?? undefined,
      opts,
    );
    form.setValue("reason", note.reason ?? undefined, opts);
  }, [note, form]);

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("update.title")}
      allowed={(current) =>
        current.canWrite && current.status === VendorCreditStatus.DRAFT
      }
      blockedMessage={t("errors.notDraft")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "update.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("update.success.title")}
      doneMessage={t("update.success.description")}
    >
      {() => (
        <>
          <TextFieldWidget
            fieldName="creditNoteNumber"
            field={withValue(field.children.creditNoteNumber, undefined, null)}
          />
          <DateFieldWidget
            fieldName="issueDate"
            utcCalendarDay
            field={withValue(field.children.issueDate, undefined, null)}
          />
          <TextFieldWidget
            fieldName="supplierVatNumber"
            field={withValue(field.children.supplierVatNumber, undefined, null)}
          />
          <TextareaFieldWidget
            fieldName="reason"
            field={withValue(field.children.reason, undefined, null)}
          />
        </>
      )}
    </VendorCreditActionPage>
  );
}

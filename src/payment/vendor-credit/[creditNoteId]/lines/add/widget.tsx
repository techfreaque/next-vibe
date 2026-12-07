"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorCreditActionPage } from "../../../action-page";
import { VendorCreditStatus } from "../../../enum";
import type definition from "./definition";

export function VendorCreditLineAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const creditNoteId =
    useWidgetForm<typeof definition.POST>()?.watch("creditNoteId") ?? "";

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("lineAdd.title")}
      allowed={(note) =>
        note.canWrite && note.status === VendorCreditStatus.DRAFT
      }
      blockedMessage={t("errors.notDraft")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lineAdd.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("lineAdd.success.title")}
      doneMessage={t("lineAdd.success.description")}
    >
      {(note) => (
        <>
          <TextFieldWidget
            fieldName="description"
            field={withValue(field.children.description, undefined, null)}
          />
          <EntityPickerFieldWidget
            fieldName="accountId"
            field={field.children.accountId}
            listData={{ companyId: note.companyId }}
          />
          <NumberFieldWidget
            fieldName="quantity"
            field={withValue(field.children.quantity, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="unitPrice"
            field={withValue(field.children.unitPrice, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="taxRate"
            field={withValue(field.children.taxRate, undefined, null)}
          />
        </>
      )}
    </VendorCreditActionPage>
  );
}

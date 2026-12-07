"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

export function VendorCreditRefundWidget({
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
      title={t("refund.title")}
      consequence={t("refund.widget.consequence")}
      allowed={(note) =>
        note.canWrite &&
        note.status === VendorCreditStatus.POSTED &&
        note.remaining > 0
      }
      blockedMessage={t("errors.amountTooHigh")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "refund.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("refund.success.title")}
      doneMessage={t("refund.success.description")}
    >
      {(note) => (
        <>
          <NumberFieldWidget
            fieldName="amount"
            field={withValue(field.children.amount, undefined, null)}
          />
          <EntityPickerFieldWidget
            fieldName="accountNodeId"
            field={field.children.accountNodeId}
            listData={{ companyId: note.companyId }}
          />
          <DateFieldWidget
            fieldName="refundDate"
            utcCalendarDay
            field={withValue(field.children.refundDate, undefined, null)}
          />
        </>
      )}
    </VendorCreditActionPage>
  );
}

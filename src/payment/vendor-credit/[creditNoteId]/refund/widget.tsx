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
import { type JSX, useEffect, useRef } from "react";

import { billDateToday } from "@/payment/bill/create/dates";

import { useVendorCredit, VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

export function VendorCreditRefundWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const creditNoteId = form?.watch("creditNoteId") ?? "";
  const { note: current } = useVendorCredit(creditNoteId);

  // Suggest the whole remaining credit, received today.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!current || !form || filledFor.current === current.id) {
      return;
    }
    filledFor.current = current.id;
    if (current.remaining > 0) {
      form.setValue("amount", current.remaining, { shouldDirty: false });
      form.setValue("refundDate", billDateToday(), { shouldDirty: false });
    }
  }, [current, form]);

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
            presentation="money"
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

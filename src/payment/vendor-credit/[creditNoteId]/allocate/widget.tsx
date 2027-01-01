"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";
import { BillStatus } from "@/payment/enum";

import { useVendorCredit, VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

export function VendorCreditAllocateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const creditNoteId = form?.watch("creditNoteId") ?? "";
  const { note: current } = useVendorCredit(creditNoteId);

  // Suggest the whole remaining credit.
  useFillFromSaved(form, current, (fill, record) => {
    if (record.remaining > 0) {
      fill("amount", record.remaining);
    }
  });

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("allocate.title")}
      consequence={t("allocate.widget.consequence")}
      allowed={(note) =>
        note.canWrite &&
        note.status === VendorCreditStatus.POSTED &&
        note.remaining > 0
      }
      blockedMessage={t("errors.amountTooHigh")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "allocate.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("allocate.success.title")}
      doneMessage={t("allocate.success.description")}
    >
      {(note) => (
        <>
          <EntityPickerFieldWidget
            fieldName="billId"
            field={field.children.billId}
            listData={{
              companyId: note.companyId,
              status: BillStatus.APPROVED,
              search: note.supplierName,
            }}
          />
          <BillRuns
            companyId={note.companyId}
            billIds={[form?.watch("billId")]}
            effect="lowers"
          />
          <NumberFieldWidget
            fieldName="amount"
            presentation="money"
            field={withValue(field.children.amount, undefined, null)}
          />
        </>
      )}
    </VendorCreditActionPage>
  );
}

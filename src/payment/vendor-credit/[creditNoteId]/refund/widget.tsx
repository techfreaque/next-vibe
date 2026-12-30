"use client";

import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import {
  AccountFieldWidget,
  paymentAccountSubtypes,
  usePostingAccounts,
} from "@/chart-of-accounts/account/account-field";
import { useAutoBankAccount } from "@/finance/bank/shared/account-picker";
import { billDateToday } from "@/payment/bill/create/dates";

import { useVendorCredit, VendorCreditActionPage } from "../../action-page";
import { VendorCreditAllocationKind, VendorCreditStatus } from "../../enum";
import type definition from "./definition";

export function VendorCreditRefundWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const creditNoteId = form?.watch("creditNoteId") ?? "";
  const { note: current } = useVendorCredit(creditNoteId);
  const companyId = current?.companyId;
  const amount = form?.watch("amount");
  const aboveRemaining =
    current !== undefined && amount !== undefined && amount > current.remaining;
  const amountLimit =
    current && aboveRemaining
      ? t("refund.widget.amountLimit", {
          amount: formatMoney(current.remaining, current.currency, locale),
        })
      : undefined;
  const refundRecorded =
    current?.remaining === 0 &&
    current.allocations.some(
      ({ kind, reversedAt }) =>
        kind === VendorCreditAllocationKind.REFUND && reversedAt === null,
    );
  const canRefund =
    data?.note === undefined &&
    current?.canWrite === true &&
    current.status === VendorCreditStatus.POSTED &&
    current.remaining > 0;
  const accounts = usePostingAccounts(
    companyId,
    canRefund,
    paymentAccountSubtypes,
  );
  const accountId = form?.watch("accountNodeId");
  useAutoBankAccount(
    {
      companyId,
      accountId,
      bankAccounts: canRefund ? accounts : undefined,
    },
    (id) => form?.setValue("accountNodeId", id),
  );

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
          disabled={
            aboveRemaining || !accounts?.some(({ id }) => id === accountId)
          }
        />
      }
      done={data?.note !== undefined || refundRecorded}
      doneTitle={t("refund.success.title")}
      doneMessage={t("refund.success.description")}
    >
      {(note) => (
        <>
          <NumberFieldWidget
            fieldName="amount"
            presentation="money"
            currency={note.currency}
            field={withValue(field.children.amount, undefined, null)}
          />
          {amountLimit && (
            <P role="alert" className="text-sm text-destructive">
              {amountLimit}
            </P>
          )}
          <AccountFieldWidget
            fieldName="accountNodeId"
            field={{
              ...field.children.accountNodeId,
              label: "refund.widget.account",
              placeholder: "refund.widget.chooseAccount",
              description: undefined,
            }}
            companyId={note.companyId}
            subtypes={paymentAccountSubtypes}
            presentation="payment"
          />
          <DateFieldWidget
            fieldName="refundDate"
            utcCalendarDay
            localizedDate
            field={withValue(field.children.refundDate, undefined, null)}
          />
          <TextFieldWidget
            fieldName="reference"
            field={withValue(field.children.reference, undefined, null)}
          />
        </>
      )}
    </VendorCreditActionPage>
  );
}

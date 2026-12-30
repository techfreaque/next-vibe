"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { useMemo, useState } from "react";
import { type JSX } from "react";

import { BillStatus } from "@/payment/enum";

import { BillDuplicateEvidence } from "../../shared/duplicate-evidence";
import billDefinition from "../get/definition";
import { ExistingBookingState } from "../get/enum";
import type definition from "./definition";
import { BillSettlement } from "./enum";

export function BillApproveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const billId = form.watch("billId");
  const expectedStatus = form.watch("expectedStatus");
  const reviewingVat = expectedStatus === BillStatus.PAID;
  const draft = expectedStatus === BillStatus.DRAFT;
  const approving = draft || expectedStatus === BillStatus.RECEIVED;
  const submitting = useWidgetIsSubmitting();
  const submit = useWidgetOnSubmit();
  const submitDraft = (approveNow: boolean): void => {
    form.setValue("approveNow", approveNow);
    submit?.();
  };
  const chosenLineId = form.watch("existingBankLineId");
  const locale = useWidgetLocale();
  const paymentLabel = (booking: {
    bookedDate: string;
    amount: string;
    currency: string;
  }): { date: string; amount: string } => ({
    date: formatDate(new Date(`${booking.bookedDate}T12:00:00Z`), locale, "PP"),
    amount: formatMoney(
      Math.abs(Number(booking.amount)),
      booking.currency,
      locale,
    ),
  });
  const interactive = useWidgetIsInteractive();
  const complete = Boolean(data?.status);
  const detailOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { billId: billId ?? "" },
        queryOptions: { enabled: interactive && Boolean(billId) && !complete },
      },
    }),
    [billId, interactive, complete],
  );
  const loaded = useEndpoint(billDefinition, detailOptions, logger, user).read
    ?.data;
  const bill = loaded?.id === billId ? loaded : undefined;
  const matchingBills = bill?.duplicateCandidates?.filter(
    ({ exact, second }) =>
      exact &&
      !second.reversed &&
      (second.status === BillStatus.APPROVED ||
        second.status === BillStatus.PAID),
  );
  const requiresEurBase =
    bill?.automaticReverseCharge && bill.currency !== "EUR";
  const toggleCharge = (): void => {
    if (expanded) {
      form.setValue("reverseChargeBase", undefined);
      form.setValue("reverseChargeRatePercent", undefined);
      form.setValue("reverseChargeEurBase", undefined);
      form.setValue("reverseChargeTaxDate", undefined);
    }
    setExpanded(!expanded);
  };

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t(reviewingVat ? "vatReview.action" : "post.title")}
      description={
        bill
          ? [
              bill.supplierName,
              bill.billNumber,
              formatMoney(bill.total, bill.currency, locale),
            ]
              .filter(Boolean)
              .join(" · ")
          : t(reviewingVat ? "vatReview.help" : "post.description")
      }
      backButton={backButton}
      primaryAction={
        data?.status !== undefined || !expectedStatus ? null : draft ? (
          <Button
            type="button"
            disabled={submitting}
            onClick={() => submitDraft(true)}
          >
            {t("post.widget.submit")}
          </Button>
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: reviewingVat ? "vatReview.save" : "post.widget.submit",
            }}
          />
        )
      }
      secondaryActions={
        draft && data?.status === undefined ? (
          <Button
            type="button"
            variant="outline"
            className="h-auto min-h-10 whitespace-normal"
            disabled={submitting}
            onClick={() => submitDraft(false)}
          >
            {t("receiveOnly")}
          </Button>
        ) : undefined
      }
    >
      {data?.status !== undefined ? (
        <ResultBanner
          variant="success"
          title={t(
            data.status === BillStatus.RECEIVED
              ? data.status
              : "post.success.title",
          )}
          message={
            data.usesSupplierVat !== undefined
              ? t("vatReview.saved")
              : data.settlement === BillSettlement.EXISTING_BOOKING &&
                  data.existingBooking
                ? t(
                    "existingBooking.linkedResult",
                    paymentLabel(data.existingBooking),
                  )
                : data.status === BillStatus.RECEIVED
                  ? undefined
                  : t(data.status)
          }
        >
          {navigation.canGoBack && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("post.widget.back")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          {!billId && (
            <EntityPickerFieldWidget
              fieldName="billId"
              field={{ ...field.children.billId, hidden: false }}
            />
          )}
          {(!navigation.current?.renderInModal || !expectedStatus) && (
            <SelectFieldWidget
              fieldName="expectedStatus"
              field={{ ...field.children.expectedStatus, hidden: false }}
            />
          )}
          {reviewingVat ? (
            <>
              <P className="text-sm text-muted-foreground">
                {t("vatReview.help")}
              </P>
              <BooleanFieldWidget
                fieldName="useSupplierVat"
                field={field.children.useSupplierVat}
              />
              <TextFieldWidget
                fieldName="vatReviewReason"
                field={field.children.vatReviewReason}
              />
            </>
          ) : (
            <P className="text-sm text-muted-foreground">
              {t("post.widget.confirmDescription")}
            </P>
          )}

          {approving && bill?.status === expectedStatus && (
            <Div className="space-y-3">
              {matchingBills && matchingBills.length > 0 && (
                <BillDuplicateEvidence pairs={matchingBills} detail />
              )}
              {bill.bankSupplierDocument === "missing" && (
                <>
                  <P className="text-sm text-muted-foreground">
                    {t("supplierDocument.missingHelp")}
                  </P>
                  <BooleanFieldWidget
                    fieldName="confirmNoSupplierDocument"
                    field={field.children.confirmNoSupplierDocument}
                  />
                </>
              )}
              {bill.possibleBankDuplicate && (
                <BooleanFieldWidget
                  fieldName="confirmSeparateBankBill"
                  field={field.children.confirmSeparateBankBill}
                />
              )}
              {bill.existingBooking?.state ===
                ExistingBookingState.ON_APPROVAL && (
                <Div className="rounded-lg border border-info/30 bg-info/10 px-4 py-3">
                  <P className="text-sm">
                    {t(
                      "existingBooking.onApproval",
                      paymentLabel(bill.existingBooking),
                    )}
                  </P>
                </Div>
              )}
              {bill.existingBooking?.state === ExistingBookingState.CHOOSE && (
                <Div className="flex flex-col gap-2 rounded-lg border border-info/30 bg-info/10 px-4 py-3">
                  <P className="text-sm">{t("existingBooking.choiceHelp")}</P>
                  {bill.existingBooking.candidates.map((candidate) => (
                    <Button
                      key={candidate.lineId}
                      type="button"
                      aria-pressed={chosenLineId === candidate.lineId}
                      variant={
                        chosenLineId === candidate.lineId
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      className="justify-start"
                      onClick={() =>
                        form.setValue("existingBankLineId", candidate.lineId)
                      }
                    >
                      {t("existingBooking.pick", {
                        ...paymentLabel(candidate),
                        counterparty: candidate.counterparty ?? "",
                      })}
                    </Button>
                  ))}
                </Div>
              )}
              {bill.purchaseOrderId && (
                <BooleanFieldWidget
                  fieldName="acceptPriceDifference"
                  field={field.children.acceptPriceDifference}
                />
              )}
            </Div>
          )}

          {approving && bill?.canRecordReverseCharge && (
            <Div className="space-y-2">
              {!requiresEurBase && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-expanded={expanded}
                  onClick={toggleCharge}
                >
                  {t("reverseCharge.title")}
                </Button>
              )}
              {bill.automaticReverseCharge && (
                <P className="text-sm text-muted-foreground">
                  {t("reverseCharge.automatic")}
                </P>
              )}
              {(expanded || requiresEurBase) && (
                <Div className="space-y-3 rounded-lg border p-3">
                  <P className="text-sm text-muted-foreground">
                    {t("reverseCharge.help")}
                  </P>
                  <NumberFieldWidget
                    fieldName="reverseChargeBase"
                    presentation="money"
                    currency={bill.currency}
                    field={withValue(
                      field.children.reverseChargeBase,
                      undefined,
                      null,
                    )}
                  />
                  {bill.currency !== "EUR" && (
                    <NumberFieldWidget
                      fieldName="reverseChargeEurBase"
                      presentation="money"
                      currency="EUR"
                      field={withValue(
                        field.children.reverseChargeEurBase,
                        undefined,
                        null,
                      )}
                    />
                  )}
                  <DateFieldWidget
                    fieldName="reverseChargeTaxDate"
                    utcCalendarDay
                    field={{
                      ...field.children.reverseChargeTaxDate,
                      description: undefined,
                    }}
                  />
                  <NumberFieldWidget
                    fieldName="reverseChargeRatePercent"
                    presentation="quantity"
                    field={withValue(
                      field.children.reverseChargeRatePercent,
                      undefined,
                      null,
                    )}
                  />
                </Div>
              )}
            </Div>
          )}
        </Div>
      )}
    </AdminForm>
  );
}

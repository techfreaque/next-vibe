"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { AccountSubtype } from "@/chart-of-accounts/enum";
import { BillStatus } from "@/payment/enum";
import { useFxPaymentPreview } from "@/payment/fx-payment-hook";

import billDefinition from "../get/definition";
import type definition from "./definition";

export function BillPayWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const billId = form.watch("billId");
  const complete = data?.status !== undefined;
  const detailOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { billId: billId ?? "" },
        queryOptions: { enabled: interactive && Boolean(billId) && !complete },
      },
    }),
    [billId, interactive, complete],
  );
  const read = useEndpoint(billDefinition, detailOptions, logger, user).read;
  const response = read?.response;
  const loaded = response?.success ? response.data : undefined;
  const bill = loaded?.id === billId ? loaded : undefined;
  const backButton = navigation.canGoBack && (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("post.widget.back")}
    </Button>
  );

  const readError = response?.success === false ? response : undefined;
  const canPay =
    bill?.status === BillStatus.APPROVED && (bill.openAmount ?? 1) > 0;
  const fx = useFxPaymentPreview({
    enabled: canPay && !complete,
    documentCurrency: bill?.currency,
    paymentCurrency: form.watch("paymentCurrency"),
    paymentAmount: form.watch("paymentAmount"),
    exchangeRate: form.watch("exchangeRate"),
    paidAt: form.watch("paidAt"),
    logger,
    user,
  });
  // Prefill the stored rate while the operator has not typed one.
  useEffect(() => {
    if (
      fx.foreign &&
      fx.storedRate !== null &&
      !form.getFieldState("exchangeRate").isDirty
    ) {
      form.setValue("exchangeRate", fx.storedRate);
    }
  }, [form, fx.foreign, fx.storedRate]);
  // In another currency the server derives the bill amount from the payment.
  const wasForeign = useRef(false);
  useEffect(() => {
    if (fx.foreign && !wasForeign.current) {
      form.setValue("amount", undefined);
    } else if (!fx.foreign && wasForeign.current) {
      form.setValue("exchangeRate", undefined);
      form.setValue("paymentAmount", undefined);
    }
    wasForeign.current = fx.foreign;
  }, [form, fx.foreign]);
  const reference = bill
    ? [
        bill.billNumber,
        bill.supplierName,
        formatMoney(bill.total, bill.currency, locale),
        bill.openAmount !== null && bill.openAmount !== bill.total
          ? t("post.widget.openAmount", {
              amount: formatMoney(bill.openAmount, bill.currency, locale),
            })
          : undefined,
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;
  return (
    <AdminForm
      title={t("post.title")}
      description={reference}
      backButton={backButton}
      primaryAction={
        canPay && !complete ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" }}
          />
        ) : null
      }
    >
      {complete ? (
        <ResultBanner
          variant="success"
          title={t("post.widget.paymentRecorded")}
          message={
            data.status === BillStatus.APPROVED
              ? t("post.widget.partialRecorded", {
                  amount: bill
                    ? formatMoney(data.openAmount, bill.currency, locale)
                    : String(data.openAmount),
                })
              : t("post.success.description")
          }
        />
      ) : canPay ? (
        <>
          <AdminFormSection title={t("post.widget.details")} columns={2}>
            {!fx.foreign && (
              <NumberFieldWidget
                fieldName="amount"
                presentation="money"
                currency={bill.currency}
                field={withValue(field.children.amount, undefined, null)}
              />
            )}
            <EntityPickerFieldWidget
              fieldName="accountNodeId"
              field={withValue(field.children.accountNodeId, undefined, null)}
              listData={{
                companyId: bill.companyId,
                postableOnly: true,
                subtypes: [AccountSubtype.BANK, AccountSubtype.CASH],
              }}
            />
            <DateFieldWidget
              fieldName="paidAt"
              utcCalendarDay
              localizedDate
              field={withValue(field.children.paidAt, undefined, null)}
            />
          </AdminFormSection>
          <AdminFormSection title={t("post.widget.fxSection")} columns={2}>
            <Span className="col-span-full text-sm text-muted-foreground">
              {t("post.widget.fxHint")}
            </Span>
            <TextFieldWidget
              fieldName="paymentCurrency"
              field={withValue(field.children.paymentCurrency, undefined, null)}
            />
            {fx.foreign && (
              <>
                <NumberFieldWidget
                  fieldName="paymentAmount"
                  presentation="money"
                  currency={fx.paymentCurrency}
                  field={withValue(
                    field.children.paymentAmount,
                    undefined,
                    null,
                  )}
                />
                <NumberFieldWidget
                  fieldName="exchangeRate"
                  presentation="quantity"
                  field={withValue(
                    field.children.exchangeRate,
                    undefined,
                    null,
                  )}
                />
                <Div className="col-span-full flex flex-col gap-1 text-sm">
                  {fx.rate !== null && fx.paymentCurrency && (
                    <Span className="text-muted-foreground">
                      {t("post.widget.rateHint", {
                        from: fx.paymentCurrency,
                        rate: String(fx.rate),
                        to: bill.currency,
                      })}
                    </Span>
                  )}
                  {fx.rateMissing && fx.rate === null && (
                    <Span className="text-warning">
                      {t("post.widget.rateMissing")}
                    </Span>
                  )}
                  {fx.convertedAmount !== null && (
                    <Span className="font-medium">
                      {t("post.widget.convertedAmount", {
                        amount: formatMoney(
                          fx.convertedAmount,
                          bill.currency,
                          locale,
                        ),
                      })}
                    </Span>
                  )}
                </Div>
              </>
            )}
          </AdminFormSection>
          <AdminFormSection title={t("post.widget.difference")} columns={2}>
            <EntityPickerFieldWidget
              fieldName="writeOffAccountId"
              field={withValue(
                field.children.writeOffAccountId,
                undefined,
                null,
              )}
              listData={{ companyId: bill.companyId, postableOnly: true }}
            />
            <TextFieldWidget
              fieldName="writeOffReason"
              field={withValue(field.children.writeOffReason, undefined, null)}
            />
            <BooleanFieldWidget
              fieldName="overpaymentAsAdvance"
              field={withValue(
                field.children.overpaymentAsAdvance,
                undefined,
                null,
              )}
            />
          </AdminFormSection>
        </>
      ) : bill ? (
        <ResultBanner
          variant="warning"
          title={t("post.errors.conflict.title")}
          message={t("post.errors.conflict.description")}
        />
      ) : !billId ? (
        <AdminFormSection title={t("post.widget.details")}>
          <EntityPickerFieldWidget
            fieldName="billId"
            field={{ ...field.children.billId, hidden: false }}
          />
        </AdminFormSection>
      ) : readError ? (
        <ResultBanner variant="danger" title={readError.message}>
          {canRetryRecordRead(readError.errorType.errorCode) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => void read?.refetch()}
            >
              {t("post.widget.retry")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        <LoadingBlock message={t("post.widget.loadingBill")} />
      )}
    </AdminForm>
  );
}

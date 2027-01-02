"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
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
import { scopedTranslation as frameworkCopy } from "next-vibe/unified-ui/hooks/i18n";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { utcDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import {
  AccountFieldWidget,
  paymentAccountSubtypes,
  paymentSourceName,
  usePostingAccounts,
} from "@/chart-of-accounts/account/account-field";
import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useAutoBankAccount } from "@/finance/bank/shared/account-picker";
import { BillStatus } from "@/payment/enum";
import { useFxPaymentPreview } from "@/payment/fx-payment-hook";
import { missedDiscountText } from "@/payment/payment-terms/missed-discount";

import { payingRunTextKey } from "../../payment-batch/enum";
import { scopedTranslation as runCopy } from "../../payment-batch/i18n";
import billDefinition from "../get/definition";
import { scopedTranslation as billCopy } from "../get/i18n";
import type definition from "./definition";

export function BillPayWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const { t: frameworkT } = frameworkCopy.scopedT(locale);
  const { t: billT } = billCopy.scopedT(locale);
  const { t: runT } = runCopy.scopedT(locale);
  const user = useWidgetUser();
  const [
    billId,
    requestedAmount,
    paymentAmount,
    accountId,
    writeOffAccount,
    writeOffReason,
    asAdvance,
  ] = form.watch([
    "billId",
    "amount",
    "paymentAmount",
    "accountNodeId",
    "writeOffAccountId",
    "writeOffReason",
    "overpaymentAsAdvance",
  ]);
  const complete = data?.status !== undefined;
  const read = useEndpoint(
    billDefinition,
    {
      read: {
        urlPathParams: { billId: billId ?? "" },
        queryOptions: { enabled: interactive && Boolean(billId) },
      },
    },
    logger,
    user,
  ).read;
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

  const showSupplierOpen = ({
    companyId: company,
    supplierName,
  }: {
    companyId: string;
    supplierName: string | null;
  }): void => {
    void import("../../list/definition").then(({ default: list }) =>
      navigation.push(list.GET, {
        data: {
          companyId: company,
          unpaid: true,
          search: supplierName ?? undefined,
        },
      }),
    );
  };

  const openRun = (batchId: string | undefined): void => {
    if (batchId) {
      void import("../../payment-batch/[batchId]/get/definition").then(
        ({ default: run }) =>
          navigation.replace(run.GET, { urlPathParams: { batchId } }),
      );
    }
  };

  const openBill = interactive && billId && (
    <Button
      type="button"
      onClick={() =>
        navigation.replace(billDefinition.GET, { urlPathParams: { billId } })
      }
    >
      {t("post.widget.openBill")}
    </Button>
  );

  const readError = response?.success === false ? response : undefined;
  const canPay =
    bill?.status === BillStatus.APPROVED &&
    (bill.openAmount ?? 0) > 0 &&
    !bill.paymentRun;
  const paidAt = form.watch("paidAt");
  const fx = useFxPaymentPreview({
    enabled: canPay && !complete,
    documentCurrency: bill?.currency,
    paymentCurrency: form.watch("paymentCurrency"),
    paymentAmount,
    exchangeRate: form.watch("exchangeRate"),
    paidAt,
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
  // The usual case is ready to confirm: everything still open, paid today,
  // from the company's bank account.
  const companyId = bill?.companyId;
  const openAmount = bill?.openAmount ?? undefined;
  const accounts = usePostingAccounts(
    companyId,
    canPay && !complete,
    paymentAccountSubtypes,
    true,
  );
  const selectedAccount = accounts?.find(({ id }) => id === accountId);
  const [today] = useState(() => utcDayFromPickerDate(new Date()));
  const prefilledBill = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (
      !canPay ||
      complete ||
      openAmount === undefined ||
      prefilledBill.current === billId
    ) {
      return;
    }
    prefilledBill.current = billId;
    if (!((form.getValues("amount") ?? 0) > 0)) {
      form.setValue("amount", openAmount);
    }
    if (form.getValues("paidAt") === undefined) {
      form.setValue("paidAt", today);
    }
  }, [billId, canPay, complete, form, openAmount, prefilledBill, today]);
  // The full amount stays the default. The discounted one is taken with a
  // click, and goes again when the payment day is past the discount.
  const offer =
    canPay && !fx.foreign && !writeOffAccount
      ? (bill?.discount.offer ?? undefined)
      : undefined;
  const payDay = formatAccountingDateInput(paidAt ?? today);
  const offerOpen =
    offer !== undefined && payDay !== undefined && payDay <= offer.until;
  const offerTaken = offer !== undefined && requestedAmount === offer.amount;
  useEffect(() => {
    if (offerTaken && !offerOpen) {
      form.setValue("amount", openAmount);
    }
  }, [form, offerOpen, offerTaken, openAmount]);
  useAutoBankAccount(
    {
      companyId,
      accountId,
      bankAccounts: canPay && !complete ? accounts : undefined,
    },
    (id) => form.setValue("accountNodeId", id),
  );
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
  const amountToBook = fx.foreign
    ? paymentAmount
    : requestedAmount || bill?.openAmount;
  const bookingCurrency = fx.foreign ? fx.paymentCurrency : bill?.currency;
  const paymentSummary =
    bill &&
    amountToBook !== undefined &&
    amountToBook !== null &&
    amountToBook > 0 &&
    bookingCurrency
      ? t("post.widget.bookingSummary", {
          amount: formatMoney(amountToBook, bookingCurrency, locale),
          bill: [bill.billNumber, bill.supplierName]
            .filter(Boolean)
            .join(" · "),
        })
      : undefined;
  return (
    <AdminForm
      title={t("post.title")}
      description={reference}
      backButton={backButton}
      primaryAction={
        canPay && !complete && interactive ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                disabled={!paymentSummary || !selectedAccount || submitting}
              >
                {t("post.widget.reviewPayment")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("post.widget.reviewPayment")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {paymentSummary}
                </AlertDialogDescription>
              </AlertDialogHeader>
              {selectedAccount && (
                <Span className="text-sm text-muted-foreground">
                  {[
                    t("accountNodeId.label"),
                    paymentSourceName(selectedAccount, locale),
                  ].join(" · ")}
                </Span>
              )}
              {paidAt && (
                <Span className="text-sm text-muted-foreground">
                  {[t("paidAt.label"), formatDocDate(paidAt, locale)].join(
                    " · ",
                  )}
                </Span>
              )}
              {fx.convertedAmount !== null && (
                <Span className="text-sm text-muted-foreground">
                  {t("post.widget.convertedAmount", {
                    amount: formatMoney(
                      fx.convertedAmount,
                      bill.currency,
                      locale,
                    ),
                  })}
                </Span>
              )}
              {writeOffAccount && writeOffReason && (
                <Span className="text-sm text-muted-foreground">
                  {[t("writeOffReason.label"), writeOffReason].join(" · ")}
                </Span>
              )}
              {asAdvance && (
                <Span className="text-sm text-muted-foreground">
                  {t("overpaymentAsAdvance.label")}
                </Span>
              )}
              <AlertDialogFooter>
                <AlertDialogCancel>
                  {frameworkT("widgets.endpointRenderer.cancel")}
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={submitting}
                  onClick={() => onSubmit?.()}
                >
                  {t("post.widget.submit")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null
      }
    >
      {complete ? (
        <ResultBanner
          variant="success"
          title={
            amountToBook && bookingCurrency && bill?.supplierName
              ? t("post.widget.paid", {
                  amount: formatMoney(amountToBook, bookingCurrency, locale),
                  supplier: bill.supplierName,
                })
              : t("post.widget.paymentRecorded")
          }
          message={[
            data.status === BillStatus.APPROVED
              ? t("post.widget.partialRecorded", {
                  amount: bill
                    ? formatMoney(data.openAmount, bill.currency, locale)
                    : String(data.openAmount),
                })
              : t("post.success.description"),
            data.discount && bill
              ? t("post.widget.discountTaken", {
                  amount: formatMoney(data.discount, bill.currency, locale),
                })
              : undefined,
            data.discountMissed &&
              missedDiscountText(
                data.discountMissed,
                data.discountUntil,
                locale,
              ),
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {openBill && (
            <Div className="flex flex-wrap gap-2">
              {openBill}
              {bill?.status === data.status && Boolean(bill.supplierOpen) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => showSupplierOpen(bill)}
                >
                  {billT("widget.showSupplierOpen")}
                </Button>
              )}
            </Div>
          )}
        </ResultBanner>
      ) : canPay ? (
        <>
          <AdminFormSection title={t("post.widget.details")} columns={2}>
            {!fx.foreign && (
              <NumberFieldWidget
                fieldName="amount"
                presentation="money"
                currency={bill.currency}
                field={{ ...field.children.amount, description: undefined }}
              />
            )}
            {offer && offerOpen && (
              <Div className="col-span-full flex flex-wrap items-center gap-2 text-sm">
                {offerTaken ? (
                  <Span className="text-muted-foreground">
                    {t("post.widget.discountTaken", {
                      amount: formatMoney(
                        offer.discount,
                        bill.currency,
                        locale,
                      ),
                    })}
                  </Span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={submitting}
                    onClick={() =>
                      form.setValue("amount", offer.amount, {
                        shouldDirty: true,
                      })
                    }
                  >
                    {t("post.widget.discountOffer", {
                      amount: formatMoney(offer.amount, bill.currency, locale),
                      date: formatDocDate(offer.until, locale),
                    })}
                  </Button>
                )}
              </Div>
            )}
            <AccountFieldWidget
              fieldName="accountNodeId"
              field={{
                ...field.children.accountNodeId,
                description: undefined,
                disabled: submitting,
                placeholder: "post.widget.pickAccount",
              }}
              companyId={companyId}
              subtypes={paymentAccountSubtypes}
              includeOwnerAccount
              presentation="payment"
            />
            <DateFieldWidget
              fieldName="paidAt"
              utcCalendarDay
              localizedDate
              field={{ ...field.children.paidAt, description: undefined }}
            />
            <TextFieldWidget
              fieldName="reference"
              field={withValue(field.children.reference, undefined, null)}
            />
          </AdminFormSection>
          <Collapsible
            defaultOpen={fx.foreign || Boolean(writeOffAccount) || asAdvance}
            className="rounded-lg border"
          >
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
              <Span className="text-sm font-medium">
                {t("post.widget.special")}
              </Span>
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-4 px-4 pb-4">
              <AdminFormSection title={t("post.widget.fxSection")} columns={2}>
                <Span className="col-span-full text-sm text-muted-foreground">
                  {t("post.widget.fxHint")}
                </Span>
                <CurrencySelectFieldWidget
                  fieldName="paymentCurrency"
                  field={withValue(
                    field.children.paymentCurrency,
                    undefined,
                    null,
                  )}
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
                <AccountFieldWidget
                  fieldName="writeOffAccountId"
                  field={withValue(
                    field.children.writeOffAccountId,
                    undefined,
                    null,
                  )}
                  companyId={bill.companyId}
                />
                <TextFieldWidget
                  fieldName="writeOffReason"
                  field={withValue(
                    field.children.writeOffReason,
                    undefined,
                    null,
                  )}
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
            </CollapsibleContent>
          </Collapsible>
        </>
      ) : bill?.paymentRun ? (
        <ResultBanner
          variant="warning"
          title={runT(payingRunTextKey(bill.paymentRun.status), {
            batchNumber: bill.paymentRun.batchNumber,
          })}
        >
          {interactive ? (
            <Button
              type="button"
              onClick={() => openRun(bill.paymentRun?.batchId)}
            >
              {runT("problems.solve.run")}
            </Button>
          ) : null}
        </ResultBanner>
      ) : bill ? (
        <ResultBanner
          variant={bill.status === BillStatus.PAID ? "success" : "warning"}
          title={t(
            bill.status === BillStatus.PAID
              ? "post.success.title"
              : "post.errors.conflict.title",
          )}
          message={t(
            bill.status === BillStatus.PAID
              ? "post.success.description"
              : "post.errors.conflict.description",
          )}
        >
          {openBill}
        </ResultBanner>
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

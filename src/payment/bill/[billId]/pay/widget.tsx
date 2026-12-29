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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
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
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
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

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import accountsDefinition from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype } from "@/chart-of-accounts/enum";
import { DocumentField } from "@/finance/document-form";
import { BillStatus } from "@/payment/enum";
import { useFxPaymentPreview } from "@/payment/fx-payment-hook";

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

  const readError = response?.success === false ? response : undefined;
  const canPay =
    bill?.status === BillStatus.APPROVED && (bill.openAmount ?? 0) > 0;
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
  const accounts = useApiQuery({
    endpoint: accountsDefinition.GET,
    requestData: {
      companyId,
      postableOnly: true,
      subtypes: [AccountSubtype.BANK, AccountSubtype.CASH],
      page: 1,
      pageSize: 200,
    },
    options: {
      enabled: canPay && !complete && Boolean(companyId),
      queryKey: `bill-payment-accounts:${companyId ?? ""}`,
    },
    logger,
    user,
  }).data?.accounts;
  const payAccounts = (accounts ?? []).filter((account) => account.isActive);
  const bankAccounts = payAccounts.filter(
    (account) => account.subtype === AccountSubtype.BANK,
  );
  const onlyBankId =
    bankAccounts.length === 1 ? bankAccounts[0]?.id : undefined;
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
  const accountSet = useRef(false);
  useEffect(() => {
    if (onlyBankId && canPay && !accountSet.current) {
      accountSet.current = true;
      if (!form.getValues("accountNodeId")) {
        form.setValue("accountNodeId", onlyBankId);
      }
    }
  }, [canPay, form, onlyBankId]);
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
                disabled={!paymentSummary || !accountId || submitting}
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
        >
          {bill?.status === data.status && Boolean(bill.supplierOpen) && (
            <Div className="flex flex-col items-start gap-3">
              <P>
                {billT("widget.supplierOwedTotal", {
                  amount: formatMoney(
                    bill.supplierOpen ?? 0,
                    bill.currency,
                    locale,
                  ),
                })}
              </P>
              <Button
                type="button"
                variant="outline"
                onClick={() => showSupplierOpen(bill)}
              >
                {billT("widget.showSupplierOpen")}
              </Button>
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
            {interactive ? (
              <DocumentField label={t("accountNodeId.label")}>
                <Select
                  disabled={submitting}
                  value={accountId ?? ""}
                  onValueChange={(id) =>
                    form.setValue("accountNodeId", id, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger
                    className="h-10"
                    aria-label={t("accountNodeId.label")}
                  >
                    <SelectValue placeholder={t("post.widget.pickAccount")} />
                  </SelectTrigger>
                  <SelectContent>
                    {payAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </DocumentField>
            ) : (
              <AccountFieldWidget
                fieldName="accountNodeId"
                field={withValue(field.children.accountNodeId, undefined, null)}
              />
            )}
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

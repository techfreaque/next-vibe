"use client";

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
import { P } from "next-vibe/ui/components/typography";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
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
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { utcDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import {
  AccountFieldWidget,
  paymentAccountSubtypes,
} from "@/chart-of-accounts/account/account-field";
import { InvoiceStatus, ManualPaymentMethod } from "@/payment/enum";
import { useFxPaymentPreview } from "@/payment/fx-payment-hook";

import invoiceListDefinition from "../../list/definition";
import invoiceDefinition from "../get/definition";
import type definition from "./definition";

export function InvoiceRecordPaymentWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();

  const disabled = useWidgetDisabled();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const invoiceId = form.watch("invoiceId");
  const shouldLoadInvoice = interactive && !data?.success;
  const validInvoiceId = z.uuid().safeParse(invoiceId).success;
  const invoiceOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { invoiceId },
        queryOptions: {
          enabled: shouldLoadInvoice && validInvoiceId,
        },
      },
    }),
    [shouldLoadInvoice, validInvoiceId, invoiceId],
  );
  const invoiceRead = useEndpoint(
    invoiceDefinition,
    invoiceOptions,
    logger,
    user,
  ).read;
  const loadedInvoice = invoiceRead?.data;
  const invoice = loadedInvoice?.id === invoiceId ? loadedInvoice : undefined;
  const readFailure =
    invoiceRead?.response?.success === false ? invoiceRead.response : undefined;
  const status = readFailure?.errorType.errorCode;
  const formVisible =
    shouldLoadInvoice &&
    !readFailure &&
    invoice?.canManage === true &&
    invoice.status === InvoiceStatus.OPEN;
  const companyId = invoice?.companyId ?? undefined;
  const currency = invoice?.currency;
  const accountNodeId = form.watch("accountNodeId");
  const [method, paidAt] = form.watch(["method", "paidAt"]);
  const methodLabel = field.children.method.options.find(
    ({ value }) => value === method,
  )?.label;
  const defaultAccount =
    method === ManualPaymentMethod.CASH
      ? invoice?.paymentAccounts?.cash
      : invoice?.paymentAccounts?.bank;
  const paymentSummary = [
    methodLabel && t(methodLabel),
    paidAt && formatDocDate(paidAt, locale),
    !accountNodeId && defaultAccount,
  ]
    .filter(Boolean)
    .join(" · ");
  const amountDue =
    invoice && currency && invoice.amountDue > 0
      ? invoice.amountDue
      : undefined;
  const reference = [
    invoice?.invoiceNumber ?? invoice?.invoiceSequenceNumber,
    invoice?.customerName ?? invoice?.companyName,
    amountDue !== undefined && currency
      ? t("widget.amountDue", {
          amount: formatMoney(amountDue, currency, locale),
        })
      : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  const fx = useFxPaymentPreview({
    enabled: formVisible,
    documentCurrency: currency,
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
  // In another currency the server derives the invoice amount from the
  // payment, so the invoice-currency amount is left out.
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

  // Only a payment that is not the open amount needs an explanation.
  const enteredAmount = fx.foreign
    ? fx.convertedAmount
    : (form.watch("amount") ?? null);
  const gap =
    enteredAmount === null || enteredAmount <= 0 || amountDue === undefined
      ? 0
      : Math.round((enteredAmount - amountDue) * 100);
  const writesOff = Boolean(form.watch("writeOffAccountId"));
  const keepsAdvance = Boolean(form.watch("overpaymentAsAdvance"));

  const receiptKey = form.watch("receiptKey");
  const generatedReceiptKey = useRef<string | undefined>(undefined);
  const didInitializeDate = useRef(false);

  useEffect(() => {
    if (formVisible && !didInitializeDate.current) {
      didInitializeDate.current = true;
      if (form.getValues("paidAt") === undefined) {
        form.setValue("paidAt", utcDayFromPickerDate(new Date()));
      }
      if (form.getValues("method") === undefined) {
        form.setValue("method", ManualPaymentMethod.BANK_TRANSFER);
      }
    }
  }, [form, formVisible]);

  useEffect(() => {
    if (!receiptKey && formVisible) {
      generatedReceiptKey.current ??= uuidv4();
      form.setValue("receiptKey", generatedReceiptKey.current);
    }
  }, [formVisible, form, receiptKey]);

  const handleViewInvoice = (): void => {
    if (invoiceId) {
      navigation.push(invoiceDefinition.GET, { urlPathParams: { invoiceId } });
    } else {
      navigation.push(invoiceListDefinition.GET);
    }
  };

  const handleBack = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      handleViewInvoice();
    }
  };

  if (data?.success === true) {
    const received = fx.foreign ? form.watch("paymentAmount") : enteredAmount;
    const receivedCurrency = fx.foreign ? fx.paymentCurrency : currency;
    const customer = invoice?.customerName ?? invoice?.companyName;
    return (
      <ResultBanner
        variant="success"
        title={
          received && receivedCurrency && customer
            ? t("widget.received", {
                amount: formatMoney(received, receivedCurrency, locale),
                customer,
              })
            : t("widget.paymentRecorded")
        }
        message={invoice?.invoiceNumber ?? undefined}
      >
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleViewInvoice}
          >
            {t("widget.viewInvoice")}
          </Button>
          {navigation.canGoBack && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("widget.back")}
            </Button>
          )}
        </Div>
      </ResultBanner>
    );
  }

  if (!formVisible) {
    const missing = !validInvoiceId || status === 404;
    const denied = status === 403 || invoice?.canManage === false;
    const unavailable = !missing && !denied && status !== undefined;
    const closed =
      invoice?.canManage === true && invoice.status !== InvoiceStatus.OPEN;
    const error = missing ? "notFound" : denied ? "forbidden" : "server";
    return (
      <AdminForm
        title={t("post.title")}
        primaryAction={null}
        className="mx-auto max-w-3xl"
      >
        {closed && !readFailure ? (
          <ResultBanner
            variant="warning"
            title={t("widget.notOpenTitle")}
            message={t("widget.notOpenMessage")}
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleViewInvoice}
            >
              {t("widget.viewInvoice")}
            </Button>
          </ResultBanner>
        ) : missing || denied || unavailable ? (
          <ResultBanner
            variant="danger"
            title={t(`post.errors.${error}.title`)}
            message={t(`post.errors.${error}.description`)}
          >
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigation.push(invoiceListDefinition.GET)}
              >
                {t("widget.backToInvoices")}
              </Button>
              {status !== undefined && canRetryRecordRead(status) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void invoiceRead?.refetch()}
                >
                  {t("widget.retryInvoice")}
                </Button>
              )}
            </Div>
          </ResultBanner>
        ) : (
          <LoadingBlock message={t("widget.loadingInvoice")} />
        )}
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("post.title")}
      description={reference || undefined}
      className="mx-auto max-w-3xl"
      backButton={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("widget.back")}
        </Button>
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.submit" }}
          disabled={
            enteredAmount === null ||
            !Number.isFinite(enteredAmount) ||
            enteredAmount <= 0 ||
            (Boolean(companyId) && !accountNodeId && !defaultAccount)
          }
        />
      }
    >
      {!fx.foreign && (
        <Div className="flex min-w-0 flex-col items-start gap-2">
          {amountDue !== undefined && currency && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-auto min-h-9 max-w-full whitespace-normal text-start"
              disabled={disabled}
              onClick={() =>
                form.setValue("amount", amountDue, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              {t("widget.useFullAmount", {
                amount: formatMoney(amountDue, currency, locale),
              })}
            </Button>
          )}
          <NumberFieldWidget
            fieldName="amount"
            presentation="money"
            currency={currency}
            field={{
              ...withValue(field.children.amount, undefined, null),
              className: "w-full [&_input]:h-10",
            }}
          />
          {gap < 0 && currency && !writesOff && (
            <P aria-live="polite" className="text-sm font-medium">
              {t("widget.remainingAfterPayment", {
                amount: formatMoney(-gap / 100, currency, locale),
              })}
            </P>
          )}
        </Div>
      )}
      {paymentSummary && (
        <P className="text-sm text-muted-foreground">{paymentSummary}</P>
      )}
      <AdminFormMore
        title={t("widget.paymentDetails")}
        expanded={
          (Boolean(companyId) && !defaultAccount && !accountNodeId) ||
          fx.foreign ||
          gap > 0 ||
          writesOff ||
          keepsAdvance ||
          Boolean(
            form.formState.errors.paidAt ?? form.formState.errors.accountNodeId,
          )
        }
      >
        <SelectFieldWidget
          fieldName="method"
          field={withValue(field.children.method, undefined, null)}
        />
        {companyId && (
          <Div className="flex min-w-0 flex-col gap-1">
            <AccountFieldWidget
              fieldName="accountNodeId"
              field={withValue(field.children.accountNodeId, undefined, null)}
              companyId={companyId}
              subtypes={paymentAccountSubtypes}
              nameFirst
            />
            {!accountNodeId && defaultAccount && (
              <Span
                className="text-sm text-muted-foreground"
                aria-live="polite"
              >
                {t("widget.defaultAccount", { name: defaultAccount })}
              </Span>
            )}
          </Div>
        )}
        <DateFieldWidget
          fieldName="paidAt"
          utcCalendarDay
          localizedDate
          field={withValue(field.children.paidAt, undefined, null)}
        />
        <Div className="col-span-full">
          {companyId && (
            <Collapsible defaultOpen={fx.foreign} className="rounded-lg border">
              <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                <Span className="flex min-w-0 flex-col gap-0.5">
                  <Span className="text-sm font-medium">
                    {t("widget.fxSection")}
                  </Span>
                  <Span className="text-xs text-muted-foreground">
                    {t("widget.fxHint")}
                  </Span>
                </Span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="grid grid-cols-1 gap-3 px-4 pb-4 @md:grid-cols-2">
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
                  </>
                )}
                {fx.foreign && currency && fx.paymentCurrency && (
                  <Div className="col-span-full flex flex-col gap-1 text-sm">
                    {fx.rate !== null && (
                      <Span className="text-muted-foreground">
                        {t("widget.rateHint", {
                          from: fx.paymentCurrency,
                          rate: String(fx.rate),
                          to: currency,
                        })}
                      </Span>
                    )}
                    {fx.rateMissing && fx.rate === null && (
                      <Span className="text-warning">
                        {t("widget.rateMissing")}
                      </Span>
                    )}
                    {fx.convertedAmount !== null && (
                      <Span className="font-medium">
                        {t("widget.convertedAmount", {
                          amount: formatMoney(
                            fx.convertedAmount,
                            currency,
                            locale,
                          ),
                        })}
                      </Span>
                    )}
                  </Div>
                )}
              </CollapsibleContent>
            </Collapsible>
          )}
        </Div>
        {companyId && (gap !== 0 || writesOff || keepsAdvance) && (
          <Div className="col-span-full">
            <AdminFormMore
              title={t("widget.difference")}
              expanded={gap > 0 || writesOff || keepsAdvance}
            >
              {(gap > 0 || keepsAdvance) && (
                <Div className="col-span-full">
                  <BooleanFieldWidget
                    fieldName="overpaymentAsAdvance"
                    field={withValue(
                      field.children.overpaymentAsAdvance,
                      undefined,
                      null,
                    )}
                  />
                </Div>
              )}
              <AccountFieldWidget
                fieldName="writeOffAccountId"
                field={withValue(
                  field.children.writeOffAccountId,
                  undefined,
                  null,
                )}
                companyId={companyId}
              />
              <TextFieldWidget
                fieldName="writeOffReason"
                field={withValue(
                  field.children.writeOffReason,
                  undefined,
                  null,
                )}
              />
            </AdminFormMore>
          </Div>
        )}
      </AdminFormMore>
    </AdminForm>
  );
}

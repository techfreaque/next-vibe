"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { utcDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";
import { z } from "zod";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { AccountSubtype } from "@/chart-of-accounts/enum";

import invoiceDefinition from "../get/definition";
import type definition from "./definition";
import { CustomerCreditUse } from "./enum";

export function InvoiceRefundWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const invoiceId = form.watch("invoiceId");
  const paysBack = form.watch("use") !== CustomerCreditUse.NEXT_INVOICE;
  const settled = data?.settledAmount !== undefined;
  const invoiceRead = useApiQuery({
    endpoint: invoiceDefinition.GET,
    urlPathParams: { invoiceId: invoiceId ?? "" },
    options: {
      enabled: interactive && !settled && z.uuid().safeParse(invoiceId).success,
    },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const invoice =
    invoiceRead.data?.id === invoiceId ? invoiceRead.data : undefined;
  const credit = invoice?.customerCredit ?? 0;

  // The whole credit, paid back today, is what nearly everyone wants.
  const filledFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!invoice || credit <= 0 || filledFor.current === invoice.id) {
      return;
    }
    filledFor.current = invoice.id;
    form.setValue("use", form.getValues("use") ?? CustomerCreditUse.PAY_BACK);
    form.setValue("amount", credit);
    form.setValue("date", utcDayFromPickerDate(new Date()));
  }, [credit, form, invoice]);

  const party = [invoice?.customerName, invoice?.invoiceNumber]
    .filter(Boolean)
    .join(" · ");
  return (
    <AdminForm
      title={t("title")}
      about={party || undefined}
      description={
        invoice && credit > 0
          ? t("widget.owed", {
              amount: formatMoney(credit, invoice.currency, locale),
            })
          : undefined
      }
      saved={settled}
      backButton={
        interactive && navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {t("widget.back")}
          </Button>
        ) : undefined
      }
      primaryAction={
        credit > 0 || !interactive ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: paysBack ? "widget.payBack" : "widget.keep",
            }}
          />
        ) : null
      }
      result={
        settled && (
          <ResultBanner
            variant="success"
            title={t("success.title")}
            message={t(
              data.settledAs === CustomerCreditUse.NEXT_INVOICE
                ? "widget.kept"
                : "widget.paidBack",
              {
                amount: formatMoney(data.settledAmount, data.currency, locale),
              },
            )}
          >
            {interactive && navigation.canGoBack && (
              <Button type="button" size="sm" onClick={() => navigation.pop()}>
                {t("widget.back")}
              </Button>
            )}
          </ResultBanner>
        )
      }
    >
      <EntityPickerFieldWidget
        fieldName="invoiceId"
        field={children.invoiceId}
      />
      {interactive && invoiceId && !invoice && invoiceRead.isLoading && (
        <LoadingBlock />
      )}
      {invoice && credit <= 0 && (
        <ResultBanner variant="info" title={t("errors.conflict.title")} />
      )}
      {(credit > 0 || !interactive) && (
        <>
          <SelectFieldWidget
            fieldName="use"
            field={withValue(children.use, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="amount"
            presentation="money"
            currency={invoice?.currency}
            field={withValue(children.amount, undefined, null)}
          />
          {paysBack && (
            <>
              <DateFieldWidget
                fieldName="date"
                utcCalendarDay
                localizedDate
                field={withValue(children.date, undefined, null)}
              />
              <AccountFieldWidget
                fieldName="accountNodeId"
                companyId={invoice?.companyId}
                subtypes={[AccountSubtype.BANK, AccountSubtype.CASH]}
                field={withValue(children.accountNodeId, undefined, null)}
              />
            </>
          )}
        </>
      )}
    </AdminForm>
  );
}

"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatMoney,
  formatMoneyAmount,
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
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, type ReactNode, useEffect, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";

import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { useDocumentVatPolicy } from "@/finance/document-vat-rates";
import { useListPrices } from "@/finance/list-prices";
import { ProductDocumentLines } from "@/finance/product-document-lines";
import {
  salesLinePreview,
  SalesLinesTotalBar,
} from "@/sales/order/shared/lines-total";
import { VatTreatment } from "@/tax/compliance/enum";

import { VatTreatmentSelect } from "../../shared/vat-treatment-select";
import type definition from "../create/definition";
import type { recurringScheduleFields } from "./schedule-fields";

function isoDay(date: Date | undefined): string | undefined {
  return utcDayFromPickerDate(date)?.toISOString().slice(0, 10);
}

/** The form behind "New recurring invoice" and "Edit". */
export function RecurringScheduleForm({
  fields,
  companyId,
  companyCurrency,
  companyPicker,
  title,
  subtitle,
  editing = false,
  children,
}: {
  fields: Pick<
    (typeof definition.POST)["fields"]["children"],
    keyof typeof recurringScheduleFields
  >;
  companyId: string | undefined;
  companyCurrency: string | undefined;
  companyPicker?: ReactNode;
  title: string;
  subtitle: string;
  /** A saved one: nothing is filled in on its own. */
  editing?: boolean;
  /** The save button. */
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const disabled = useWidgetDisabled();
  const interactive = useWidgetIsInteractive();
  const { canGoBack, pop } = useWidgetNavigation();
  const [picked, setPicked] = useState<PickedCustomer>();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [partnerId, lineValues, nextRunDate, endDate, currency, vatTreatment] =
    useWatch({
      control: form.control,
      name: [
        "partnerId",
        "lineItems",
        "nextRunDate",
        "endDate",
        "currency",
        "vatTreatment",
      ],
    });
  const lines = useMemo(() => lineValues ?? [], [lineValues]);

  const contact = useApiQuery({
    endpoint: partnerDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: interactive && Boolean(partnerId) },
    logger,
    user,
  }).data;
  const customer =
    contact && contact.id === partnerId
      ? { name: contact.name, email: contact.email }
      : picked?.id === partnerId
        ? picked
        : undefined;

  const { exemptionNotice } = useDocumentVatPolicy(companyId, interactive);
  // Reverse charge, exports and exempt sales carry no VAT on any line.
  const vatFree =
    Boolean(exemptionNotice) ||
    (vatTreatment !== undefined && vatTreatment !== VatTreatment.DOMESTIC);
  useEffect(() => {
    if (vatFree && interactive) {
      lines.forEach((line, index) => {
        if (line.taxRate) {
          form.setValue(`lineItems.${index}.taxRate`, 0, { shouldDirty: true });
        }
      });
    }
  }, [form, interactive, lines, vatFree]);

  const usualCurrency = z
    .enum(CurrenciesArr)
    .safeParse(contact?.defaultCurrency ?? companyCurrency);
  const shownCurrency = currency ?? usualCurrency.data;
  const listPrice = useListPrices({
    companyId,
    partnerId: partnerId,
    currency: shownCurrency,
    lines,
  });
  const money = (amount: number): string =>
    shownCurrency
      ? formatMoney(amount, shownCurrency, locale)
      : formatMoneyAmount(amount, locale);

  const { errors, isSubmitted } = form.formState;
  const customerError = isSubmitted && !partnerId;
  const showOptions = Boolean(
    optionsOpen ||
    errors.title ||
    errors.notes ||
    errors.dueDays ||
    errors.currency,
  );
  const revalidate = { shouldDirty: true, shouldValidate: isSubmitted };

  return (
    <AdminRecordDetail
      wideBody
      title={title}
      subtitle={subtitle}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("recurring.listTitle")}
          </Button>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        {companyPicker}
        <DocumentField
          label={t("fields.partnerId")}
          error={customerError ? t("errors.customerMissing") : undefined}
        >
          <CustomerPicker
            companyId={companyId}
            selected={customer}
            disabled={disabled}
            invalid={customerError}
            onSelect={(choice) => {
              setPicked(choice);
              form.setValue("partnerId", choice.id, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
          />
        </DocumentField>

        <Div className="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2">
          <SelectFieldWidget fieldName="frequency" field={fields.frequency} />
          <DocumentField
            label={t(editing ? "fields.nextRunDate" : "fields.firstRunDate")}
            error={errors.nextRunDate ? t("errors.pastDate") : undefined}
          >
            <DatePicker
              name="nextRunDate"
              aria-label={t(
                editing ? "fields.nextRunDate" : "fields.firstRunDate",
              )}
              value={pickerDateFromUtcDay(nextRunDate)}
              onChange={(date) =>
                form.setValue("nextRunDate", isoDay(date) ?? "", revalidate)
              }
              disabled={disabled}
              locale={locale}
            />
          </DocumentField>
          <SelectFieldWidget fieldName="delivery" field={fields.delivery} />
          <DocumentField
            label={t("fields.endDate")}
            help={t("fields.endDateHint")}
          >
            <DatePicker
              name="endDate"
              aria-label={t("fields.endDate")}
              placeholder={t("fields.noEnd")}
              value={pickerDateFromUtcDay(endDate)}
              onChange={(date) =>
                form.setValue("endDate", isoDay(date), revalidate)
              }
              disabled={disabled}
              locale={locale}
            />
          </DocumentField>
        </Div>

        <ProductDocumentLines
          lines={lines}
          errors={
            Array.isArray(errors.lineItems) ? errors.lineItems : undefined
          }
          companyId={companyId}
          disabled={disabled}
          selling
          discounts={false}
          vatFree={vatFree}
          startWithLine={!editing}
          maxLines={100}
          listPrice={listPrice}
          money={money}
          lineTotal={(line) => salesLinePreview(line, shownCurrency).lineTotal}
          onChange={(next, typed) =>
            form.setValue(
              "lineItems",
              next.map(
                ({ productId, description, quantity, unitPrice, taxRate }) => ({
                  productId,
                  description,
                  quantity,
                  unitPrice,
                  taxRate: taxRate ?? 0,
                }),
              ),
              { shouldDirty: typed, shouldValidate: isSubmitted },
            )
          }
        />

        <Div className="flex min-w-0 flex-col gap-3">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="self-start px-0"
            aria-expanded={showOptions}
            onClick={() => setOptionsOpen((open) => !open)}
          >
            {t(
              showOptions ? "recurring.fewerOptions" : "recurring.moreOptions",
            )}
          </Button>
          {showOptions && (
            <Div className="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2">
              <NumberFieldWidget
                fieldName="dueDays"
                presentation="quantity"
                field={fields.dueDays}
              />
              <CurrencySelectFieldWidget
                fieldName="currency"
                field={fields.currency}
              />
              <VatTreatmentSelect
                value={vatTreatment}
                disabled={disabled}
                onChange={(choice) =>
                  form.setValue("vatTreatment", choice, { shouldDirty: true })
                }
              />
              <TextFieldWidget fieldName="title" field={fields.title} />
              <Div className="@md:col-span-2">
                <TextareaFieldWidget fieldName="notes" field={fields.notes} />
              </Div>
            </Div>
          )}
        </Div>

        <SalesLinesTotalBar
          lines={lines}
          currency={shownCurrency}
          listPrice={listPrice}
        >
          {children}
        </SalesLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

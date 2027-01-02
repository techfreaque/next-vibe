"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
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
import { AdminRecordContext } from "next-vibe/unified-ui/_shared/admin-record-context";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { isAdminAdvancedField } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-field-schema";
import { AdminAdvancedFields } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-fields";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import type { JSX, ReactNode } from "react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useController, useWatch } from "react-hook-form";
import { z } from "zod";

import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { useDocumentVatPolicy } from "@/finance/document-vat-rates";
import { useListPrices } from "@/finance/list-prices";
import {
  type ProductDocumentLine,
  ProductDocumentLines,
} from "@/finance/product-document-lines";
import paymentTermsDefinition from "@/payment/payment-terms/list/definition";
import {
  DEFAULT_PAYMENT_DAYS,
  instalmentDueDate,
  scheduleDueDate,
} from "@/payment/payment-terms/schedule";
import {
  salesLinePreview,
  SalesLinesTotalBar,
} from "@/sales/order/shared/lines-total";
import { VatTreatment } from "@/tax/compliance/enum";
import customerDefinition from "@/users/user/[id]/definition";

import type definition from "../create/definition";
import type { invoiceDraftFields } from "./draft-fields";
import { InvoiceDraftLayoutContext } from "./draft-layout";
import { VatTreatmentSelect } from "./vat-treatment-select";

const USUAL_TERMS = "usual";
const OWN_DATE = "own";

/** An invoice line always carries its VAT rate. */
function invoiceLine(
  line: ProductDocumentLine,
): ProductDocumentLine & { taxRate: number } {
  return { ...line, taxRate: line.taxRate ?? 0 };
}

/** The form behind "New invoice" and "Edit draft". */
export function InvoiceDraftForm({
  fields,
  companyId,
  companyCurrency,
  companyPicker,
  title,
  subtitle,
  editing = false,
  quickIssue = false,
  draftAction,
  children,
}: {
  fields: Pick<
    (typeof definition.POST)["fields"]["children"],
    keyof typeof invoiceDraftFields
  >;
  companyId: string | undefined;
  companyCurrency: string | undefined;
  companyPicker?: ReactNode;
  title: string;
  subtitle?: string;
  quickIssue?: boolean;
  draftAction?: ReactNode;
  /** A saved draft: nothing is filled in on its own. */
  editing?: boolean;
  /** The save button. */
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop } = useWidgetNavigation();
  const disabled = useWidgetDisabled();
  const isSubmitting = useWidgetIsSubmitting();
  const response = useWidgetResponse();
  const saveError = response?.success === false ? response : undefined;
  const locale = useWidgetLocale();
  const adminTool = useContext(AdminRecordContext) !== null;
  const embedded = useContext(InvoiceDraftLayoutContext) === "embedded";
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [picked, setPicked] = useState<PickedCustomer>();
  const [defaultsOpen, setDefaultsOpen] = useState(false);
  const lineValues = useWatch({ control: form.control, name: "lineItems" });
  const lines = useMemo(() => lineValues ?? [], [lineValues]);
  const [paymentTermsId, currency, vatTreatment] = useWatch({
    control: form.control,
    name: ["paymentTermsId", "currency", "vatTreatment"],
  });
  const { field: customerField, fieldState: customerFieldState } =
    useController({ control: form.control, name: "customerId" });
  const customerId = customerField.value;
  // The picker already knows the chosen name. Resolve prefilled IDs through the
  // authorized customer read, and keep a selected-state label on failure.
  const displayCustomerId = customerId;
  const readCustomer =
    interactive && Boolean(displayCustomerId) && !customerFieldState.isDirty;
  const customerOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { id: displayCustomerId ?? "" },
        queryOptions: { enabled: readCustomer },
      },
    }),
    [displayCustomerId, readCustomer],
  );
  const customerRead = useEndpoint(
    customerDefinition,
    customerOptions,
    logger,
    user,
  ).read;
  const selectedCustomer =
    readCustomer &&
    customerRead?.data?.userProfile.basicInfo.id === displayCustomerId
      ? customerRead.data
      : undefined;
  const selectedCustomerLabel = customerId
    ? selectedCustomer?.privateName || t("post.widget.customerSelected")
    : undefined;
  const { exemptionNotice } = useDocumentVatPolicy(companyId, interactive);
  // Reverse charge, exports and exempt sales carry no VAT on any line.
  const vatFree =
    Boolean(exemptionNotice) ||
    (vatTreatment !== undefined && vatTreatment !== VatTreatment.DOMESTIC);
  const usualCurrency = z.enum(CurrenciesArr).safeParse(companyCurrency);
  const effectiveCurrency =
    currency ??
    (companyCurrency
      ? usualCurrency.success
        ? usualCurrency.data
        : "EUR"
      : undefined);
  const initializedDefaults = useRef(false);
  useEffect(() => {
    if (!interactive || editing || initializedDefaults.current) {
      return;
    }
    initializedDefaults.current = true;
    const now = new Date();
    const today = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
    );
    if (
      !form.getValues("supplyDate") &&
      !form.getFieldState("supplyDate").isDirty
    ) {
      form.setValue("supplyDate", today, {
        shouldDirty: false,
      });
    }
    if (
      !form.getValues("vatTreatment") &&
      !form.getFieldState("vatTreatment").isDirty
    ) {
      form.setValue("vatTreatment", VatTreatment.DOMESTIC, {
        shouldDirty: false,
      });
    }
  }, [editing, form, interactive]);
  useEffect(() => {
    if (vatFree && interactive) {
      lines.forEach((line, index) => {
        if (line.taxRate) {
          form.setValue(`lineItems.${index}.taxRate`, 0, { shouldDirty: true });
        }
      });
    }
  }, [form, interactive, vatFree, lines]);

  // Who gets it, and until when it has to be paid.
  const partnerId = useWatch({ control: form.control, name: "partnerId" });
  const contact = useApiQuery({
    endpoint: partnerDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: interactive && Boolean(partnerId) },
    logger,
    user,
  }).data;
  const customer =
    partnerId && contact?.id === partnerId
      ? { name: contact.name, email: contact.email }
      : partnerId && picked?.id === partnerId
        ? picked
        : undefined;
  const terms =
    useApiQuery({
      endpoint: paymentTermsDefinition.GET,
      requestData: { companyId },
      options: {
        enabled: interactive && Boolean(companyId),
        queryKey: `invoice-draft-terms:${companyId ?? ""}`,
      },
      logger,
      user,
    }).data?.terms ?? [];
  const typedDueDate = useWatch({ control: form.control, name: "dueDate" });
  const agreedTerm = terms.find(
    ({ id }) => id === contact?.customerPaymentTermsId,
  );
  const agreedDays = contact?.customerPaymentTermsDays ?? null;
  const usualTerms = agreedTerm
    ? t("post.widget.termsCustomerNamed", { name: agreedTerm.name })
    : agreedDays !== null
      ? t("post.widget.termsCustomer", { days: agreedDays })
      : t("post.widget.termsStandard", { days: DEFAULT_PAYMENT_DAYS });
  const [todayUtc] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  });
  const activeTerm =
    terms.find(({ id }) => id === paymentTermsId) ?? agreedTerm;
  const resultingDueDate = paymentTermsId
    ? activeTerm && scheduleDueDate(activeTerm, todayUtc)
    : typedDueDate
      ? new Date(typedDueDate)
      : activeTerm
        ? scheduleDueDate(activeTerm, todayUtc)
        : instalmentDueDate(todayUtc, {
            days: agreedDays ?? DEFAULT_PAYMENT_DAYS,
            endOfMonth: false,
          });
  const chooseTerms = (choice: string): void => {
    form.setValue("dueDate", undefined, { shouldDirty: true });
    form.setValue(
      "paymentTermsId",
      choice === USUAL_TERMS ? undefined : choice,
      { shouldDirty: true, shouldValidate: true },
    );
  };
  const typeDueDate = (date: Date | undefined): void => {
    form.setValue("paymentTermsId", undefined, { shouldDirty: true });
    form.setValue("dueDate", utcDayFromPickerDate(date), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  // What rarely changes, said in one line.
  const supplyDate = useWatch({ control: form.control, name: "supplyDate" });
  const suppliedOn = supplyDate ? new Date(supplyDate) : todayUtc;
  const treatment = vatTreatment ?? VatTreatment.DOMESTIC;
  const treatmentOptions = fields.vatTreatment.options;
  const treatmentLabel = treatmentOptions.find(
    ({ value }) => value === treatment,
  )?.label;
  const defaults = [
    effectiveCurrency,
    suppliedOn.getTime() === todayUtc.getTime()
      ? t("post.widget.suppliedToday")
      : t("post.widget.suppliedOn", {
          date: formatDocDate(suppliedOn, locale),
        }),
    treatmentLabel ? t(treatmentLabel) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
  const defaultsInvalid = Boolean(
    form.formState.errors.supplyDate ??
    form.formState.errors.vatTreatment ??
    form.formState.errors.currency,
  );

  const listPrice = useListPrices({
    companyId,
    partnerId: partnerId,
    currency: effectiveCurrency,
    lines,
  });
  const money = (amount: number): string =>
    effectiveCurrency
      ? formatMoney(amount, effectiveCurrency, locale)
      : formatMoneyAmount(amount, locale);

  // A customer who signed up online and is no contact yet.
  const accountPicker = (
    <Div className="flex min-w-0 flex-col items-start gap-2">
      <Span className="text-sm font-medium">{t("customerId.label")}</Span>
      {interactive && !disabled ? (
        <DocumentScopePicker
          kind="customer"
          value={customerId}
          appliedLabel={selectedCustomerLabel}
          required
          onSelect={(id) => customerField.onChange(id)}
        />
      ) : (
        <EntityPickerFieldWidget
          fieldName="customerId"
          field={fields.customerId}
        />
      )}
      {interactive && !disabled && customerId && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            form.setValue("customerId", undefined, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        >
          {t("post.widget.clearCustomer")}
        </Button>
      )}
    </Div>
  );

  const notesField = (
    <DocumentField label={t("notes.label")} help={t("notes.description")}>
      <TextareaFieldWidget
        fieldName="notes"
        field={{
          ...fields.notes,
          label: undefined,
          description: undefined,
        }}
      />
    </DocumentField>
  );
  const totalBar = (
    <SalesLinesTotalBar
      lines={lines}
      currency={effectiveCurrency}
      listPrice={listPrice}
      placement={quickIssue ? "before" : undefined}
    >
      {children}
    </SalesLinesTotalBar>
  );

  const customerError = form.formState.isSubmitted && !partnerId && !customerId;
  const lineErrors = form.formState.errors.lineItems;
  const content = (
    <>
      {isSubmitting && (
        <Div aria-live="polite" className="text-sm font-medium">
          {t("post.widget.saving")}
        </Div>
      )}
      {!isSubmitting && saveError && (
        <Div role="alert">
          <ResultBanner
            variant="danger"
            title={t("post.widget.saveFailed")}
            message={t("post.widget.saveFailedHint")}
          >
            {saveError.errorType.errorCode < 500 && (
              <P className="text-sm">{saveError.message}</P>
            )}
          </ResultBanner>
        </Div>
      )}

      {quickIssue && totalBar}
      <Div className="flex w-full min-w-0 flex-col gap-5">
        {companyPicker}
        {customerId ? (
          accountPicker
        ) : interactive ? (
          <DocumentField
            label={t("partnerId.label")}
            error={customerError ? t("post.widget.customerMissing") : undefined}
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
        ) : (
          <EntityPickerFieldWidget
            fieldName="partnerId"
            field={fields.partnerId}
          />
        )}

        {quickIssue && !vatFree && (
          <P className="text-sm text-muted-foreground">
            {t("post.widget.taxHelp")}
          </P>
        )}
        {exemptionNotice && (
          <P className="rounded-md bg-muted/40 p-3 text-sm">
            {exemptionNotice}
          </P>
        )}
        <ProductDocumentLines
          lines={lines}
          errors={Array.isArray(lineErrors) ? lineErrors : undefined}
          companyId={companyId}
          disabled={disabled}
          selling
          discounts={false}
          vatFree={vatFree}
          startWithLine={!editing}
          maxLines={100}
          listPrice={listPrice}
          shaped
          money={money}
          lineTotal={(line) =>
            salesLinePreview(line, effectiveCurrency).lineTotal
          }
          onChange={(next, typed) =>
            form.setValue("lineItems", next.map(invoiceLine), {
              shouldDirty: typed,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />

        {!quickIssue && totalBar}
        {draftAction && <Div className="flex">{draftAction}</Div>}

        <Div className="flex min-w-0 flex-col gap-3">
          <Div className="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2">
            <DocumentField label={t("paymentTermsId.label")}>
              <Select
                disabled={disabled}
                value={
                  paymentTermsId ?? (typedDueDate ? OWN_DATE : USUAL_TERMS)
                }
                onValueChange={chooseTerms}
              >
                <SelectTrigger
                  className="h-10"
                  aria-label={t("paymentTermsId.label")}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={USUAL_TERMS}>{usualTerms}</SelectItem>
                  {terms.map((term) => (
                    <SelectItem key={term.id} value={term.id}>
                      {term.name}
                    </SelectItem>
                  ))}
                  {typedDueDate && !paymentTermsId && (
                    <SelectItem value={OWN_DATE}>
                      {t("post.widget.ownDate")}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </DocumentField>
            <DocumentField label={t("dueDate.label")}>
              <DatePicker
                name="dueDate"
                aria-label={t("dueDate.label")}
                value={pickerDateFromUtcDay(resultingDueDate ?? undefined)}
                onChange={typeDueDate}
                disabled={disabled}
                locale={locale}
              />
            </DocumentField>
          </Div>

          <Div className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <Span>{defaults}</Span>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="px-1"
              aria-expanded={defaultsOpen || defaultsInvalid}
              onClick={() => setDefaultsOpen((open) => !open)}
            >
              {t(
                defaultsOpen
                  ? "post.widget.closeDefaults"
                  : "post.widget.changeDefaults",
              )}
            </Button>
          </Div>
          {(defaultsOpen || defaultsInvalid) && (
            <Div className="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
              <DocumentField label={t("currency.label")}>
                <Select
                  disabled={disabled}
                  value={effectiveCurrency ?? ""}
                  onValueChange={(code) => {
                    const chosen = z.enum(CurrenciesArr).safeParse(code);
                    if (chosen.success) {
                      form.setValue("currency", chosen.data, {
                        shouldDirty: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger
                    className="h-10"
                    aria-label={t("currency.label")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CurrenciesArr.map((code) => (
                      <SelectItem key={code} value={code}>
                        {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </DocumentField>
              <DocumentField
                label={t("supplyDate.label")}
                help={t("supplyDate.description")}
              >
                <DatePicker
                  name="supplyDate"
                  aria-label={t("supplyDate.label")}
                  value={pickerDateFromUtcDay(suppliedOn)}
                  onChange={(date) =>
                    form.setValue("supplyDate", utcDayFromPickerDate(date), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  disabled={disabled}
                  locale={locale}
                />
              </DocumentField>
              <VatTreatmentSelect
                value={vatTreatment}
                disabled={disabled}
                onChange={(choice) =>
                  form.setValue("vatTreatment", choice, { shouldDirty: true })
                }
              />
            </Div>
          )}
        </Div>

        {(adminTool || embedded) && isAdminAdvancedField(fields.notes) ? (
          <AdminAdvancedFields fieldNames={["notes", "customerId"]}>
            <Div className="flex min-w-0 flex-col gap-4">
              {notesField}
              {!customerId && accountPicker}
            </Div>
          </AdminAdvancedFields>
        ) : (
          notesField
        )}
      </Div>
    </>
  );
  if (embedded) {
    return (
      <>
        <P className="text-sm text-muted-foreground">{subtitle}</P>
        {content}
      </>
    );
  }
  return (
    <AdminRecordDetail
      wideBody
      title={title}
      subtitle={subtitle}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
      {content}
    </AdminRecordDetail>
  );
}

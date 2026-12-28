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
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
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
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { isAdminAdvancedField } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-field-schema";
import { AdminAdvancedFields } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-fields";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import {
  type JSX,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useController, useFieldArray, useWatch } from "react-hook-form";
import { z } from "zod";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import companyDefinition from "@/companies/[companyId]/get/definition";
import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentDraftLines } from "@/finance/document-draft-lines";
import { DocumentField, DocumentTotalBar } from "@/finance/document-form";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatPolicy,
} from "@/finance/document-vat-rates";
import paymentTermsDefinition from "@/payment/payment-terms/list/definition";
import {
  DEFAULT_PAYMENT_DAYS,
  instalmentDueDate,
  scheduleDueDate,
} from "@/payment/payment-terms/schedule";
import { VatTreatment } from "@/tax/compliance/enum";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";
import customerDefinition from "@/users/user/[id]/definition";

import { calculateInvoiceLine } from "../line/amounts";
import type definition from "./definition";

const USUAL_TERMS = "usual";
const OWN_DATE = "own";

export function InvoiceCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push, replace } = useWidgetNavigation();
  const disabled = useWidgetDisabled();
  const isSubmitting = useWidgetIsSubmitting();
  const [picked, setPicked] = useState<PickedCustomer>();
  const [defaultsOpen, setDefaultsOpen] = useState(false);
  const response = useWidgetResponse();
  const saveError = response?.success === false ? response : undefined;
  const locale = useWidgetLocale();
  const adminTool = useContext(AdminRecordContext) !== null;
  const t = useWidgetTranslation<typeof definition.POST>();
  const lineItems = useFieldArray({ control: form.control, name: "lineItems" });
  const lineValues = useWatch({ control: form.control, name: "lineItems" });
  const watchedLines = useMemo(() => lineValues ?? [], [lineValues]);
  const paymentTermsId = useWatch({
    control: form.control,
    name: "paymentTermsId",
  });
  const currency = useWatch({ control: form.control, name: "currency" });
  const { field: companyField } = useController({
    control: form.control,
    name: "companyId",
  });
  const { field: customerField, fieldState: customerFieldState } =
    useController({
      control: form.control,
      name: "customerId",
    });
  const toolCompanyId = useToolCompanyId();
  const companyId = companyField.value;
  const customerId = customerField.value;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const workspace = useWorkspaceCompany();
  const workspaceCompany = workspace?.companies.find(
    ({ id }) => id === companyId,
  );
  // The invoice uses the saved company details even if the workspace was
  // opened before an owner edited them.
  const readCompany = interactive && !data?.invoice?.id && Boolean(companyId);
  const companyOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId },
        queryOptions: { enabled: readCompany },
      },
    }),
    [companyId, readCompany],
  );
  const companyRead = useEndpoint(
    companyDefinition,
    companyOptions,
    logger,
    user,
  ).read;
  const savedCompany = companyRead?.data;
  const company =
    savedCompany?.id === companyId ? savedCompany : workspaceCompany;
  // The picker already knows the chosen name. Resolve prefilled IDs through the
  // authorized customer read, and keep a selected-state label on failure.
  const displayCustomerId = data?.invoice?.customerId ?? customerId;
  const readCustomer =
    interactive &&
    Boolean(displayCustomerId) &&
    (Boolean(data?.invoice?.id) || !customerFieldState.isDirty);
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
  const { choices: vatRates, exemptionNotice } = useDocumentVatPolicy(
    companyId,
    interactive && !data?.invoice?.id,
  );
  const vatTreatment = useWatch({
    control: form.control,
    name: "vatTreatment",
  });
  // Reverse charge, exports and exempt sales carry no VAT on any line.
  const vatFree =
    Boolean(exemptionNotice) ||
    (vatTreatment !== undefined && vatTreatment !== VatTreatment.DOMESTIC);
  const companyCurrency = z.enum(CurrenciesArr).safeParse(company?.currency);
  const effectiveCurrency =
    currency ??
    (company && company.id === companyId
      ? companyCurrency.success
        ? companyCurrency.data
        : "EUR"
      : undefined);
  const initializedDefaults = useRef(false);
  useEffect(() => {
    if (!interactive || data?.invoice?.id || initializedDefaults.current) {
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
  }, [data?.invoice?.id, form, interactive]);
  useEffect(() => {
    if (vatFree && interactive) {
      watchedLines.forEach((line, index) => {
        if (line.taxRate) {
          form.setValue(`lineItems.${index}.taxRate`, 0, { shouldDirty: true });
        }
      });
    }
  }, [form, interactive, vatFree, watchedLines]);
  // The invoice opens with one empty line, ready to type.
  const usualRate = vatFree ? 0 : newLineVatRate(vatRates, watchedLines);
  // Loading the form can reset it, so the line comes back until it is removed.
  const lineRemoved = useRef(false);
  const lineCount = lineItems.fields.length;
  const setLines = lineItems.replace;
  const saved = Boolean(data?.invoice?.id);
  useEffect(() => {
    if (interactive && !saved && lineCount === 0 && !lineRemoved.current) {
      setLines([
        { description: "", quantity: 1, unitPrice: 0, taxRate: usualRate },
      ]);
    }
  }, [interactive, lineCount, saved, setLines, usualRate]);
  // The company's rates arrive after the line: fill them in once.
  const firstRate = useRef(false);
  const ratesReady = vatRates.length > 0;
  useEffect(() => {
    if (!interactive || !ratesReady || vatFree || firstRate.current) {
      return;
    }
    firstRate.current = true;
    const usual = newLineVatRate(vatRates, []);
    (form.getValues("lineItems") ?? []).forEach((line, index) => {
      if (!line.description && !line.taxRate) {
        form.setValue(`lineItems.${index}.taxRate`, usual);
      }
    });
  }, [form, interactive, ratesReady, vatFree, vatRates]);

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
        queryKey: `invoice-create-terms:${companyId ?? ""}`,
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
  const treatmentOptions = field.children.vatTreatment.options;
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

  const lineSettlement = supportsLineCentSettlement(effectiveCurrency ?? "EUR")
    ? LINE_SETTLEMENT_V1
    : undefined;
  const amounts = watchedLines.map((line) =>
    calculateInvoiceLine(line, lineSettlement),
  );
  const hasIncompleteAmounts = amounts.some(
    (line) => !Number.isFinite(line.lineTotal),
  );
  const totalUnits = amounts.reduce(
    (sum, line) => sum + Math.round(line.lineTotal * 10_000),
    0,
  );
  const vatUnits = amounts.reduce(
    (sum, line) => sum + Math.round(line.taxAmount * 10_000),
    0,
  );
  const totalCents = Math.round(totalUnits / 100);
  const vatCents = Math.round(vatUnits / 100);
  const money = (amount: number): string =>
    effectiveCurrency
      ? formatMoney(amount, effectiveCurrency, locale)
      : formatMoneyAmount(amount, locale);
  const handleView = (invoiceId: string): void => {
    void import("../[invoiceId]/get/definition").then((module) => {
      replace(module.default.GET, { urlPathParams: { invoiceId } });
      return undefined;
    });
  };

  const handleSend = (invoiceId: string): void => {
    void import("../[invoiceId]/send/definition").then((module) => {
      push(module.default.POST, {
        urlPathParams: { invoiceId },
        renderInModal: true,
      });
      return undefined;
    });
  };

  useOpenSaved(data?.invoice.id, handleView);

  if (data?.invoice) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={
            data.invoice.invoiceSequenceNumber !== null
              ? t("post.widget.draftSavedNumber", {
                  number: data.invoice.invoiceSequenceNumber,
                })
              : t("post.widget.draftSaved")
          }
          message={formatMoney(
            data.invoice.amount,
            data.invoice.currency,
            locale,
          )}
        >
          <Div className="flex min-w-0 flex-col items-start gap-3">
            {(customer?.name ?? selectedCustomer?.privateName) && (
              <P className="text-sm">
                {customer?.name ?? selectedCustomer?.privateName}
              </P>
            )}
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => handleSend(data.invoice.id)}
              >
                {t("post.widget.sendNow")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleView(data.invoice.id)}
              >
                {t("post.widget.viewButton")}
              </Button>
            </Div>
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }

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
          field={field.children.customerId}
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
          ...field.children.notes,
          label: undefined,
          description: undefined,
        }}
      />
    </DocumentField>
  );
  const customerError = form.formState.isSubmitted && !partnerId && !customerId;
  return (
    <AdminRecordDetail
      wideBody
      title={t("post.title")}
      subtitle={t("post.widget.draftHint")}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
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

      <Div className="flex w-full min-w-0 flex-col gap-6">
        {!toolCompanyId && (
          <DocumentField label={t("companyId.label")}>
            {interactive && !disabled ? (
              <DocumentScopePicker
                kind="company"
                value={companyId}
                appliedLabel={
                  company?.id === companyId ? company?.name : undefined
                }
                required
                onSelect={(id) => companyField.onChange(id)}
              />
            ) : (
              <EntityPickerFieldWidget
                fieldName="companyId"
                showLabel={false}
                field={field.children.companyId}
              />
            )}
          </DocumentField>
        )}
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
            field={field.children.partnerId}
          />
        )}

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
              <DocumentField
                label={t("vatTreatment.label")}
                help={t("vatTreatment.description")}
              >
                <Select
                  disabled={disabled}
                  value={treatment}
                  onValueChange={(choice) => {
                    const option = treatmentOptions.find(
                      ({ value }) => value === choice,
                    );
                    if (option) {
                      form.setValue("vatTreatment", option.value, {
                        shouldDirty: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger
                    className="h-10"
                    aria-label={t("vatTreatment.label")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {treatmentOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </DocumentField>
            </Div>
          )}
        </Div>

        {exemptionNotice && (
          <P className="rounded-md bg-muted/40 p-3 text-sm">
            {exemptionNotice}
          </P>
        )}
        <DocumentDraftLines
          locale={locale}
          disabled={disabled}
          maxLines={100}
          framed={false}
          labels={{
            title: t("post.widget.items"),
            description: t("post.widget.item"),
            descriptionPlaceholder: t("post.widget.linePlaceholder"),
            quantity: t("post.widget.quantity"),
            unitPrice: t("post.widget.unitPrice"),
            taxRate: t("post.widget.taxRate"),
            total: t("post.widget.lineTotal"),
            add: t("post.widget.addItem"),
            remove: t("post.widget.removeItem"),
            empty: t("post.widget.itemsHint"),
            invalid: t("post.widget.itemError"),
          }}
          rows={lineItems.fields.map((itemField, index) => {
            const line = watchedLines[index] ?? itemField;
            const errors = form.formState.errors.lineItems?.[index];
            const taxControl = (
              <DocumentVatPicker
                rates={vatRates}
                value={line.taxRate}
                label={t("post.widget.taxRate")}
                manualLabel={t("post.widget.manualTaxRate")}
                disabled={disabled || vatFree}
                invalid={Boolean(errors?.taxRate)}
                onChange={(rate) =>
                  form.setValue(`lineItems.${index}.taxRate`, rate, {
                    shouldDirty: true,
                  })
                }
              />
            );
            return {
              ...line,
              taxControl,
              id: itemField.id,
              formattedTotal: Number.isFinite(amounts[index]?.lineTotal)
                ? money(amounts[index]?.lineTotal ?? 0)
                : "",
              errors: {
                description: Boolean(errors?.description),
                quantity: Boolean(errors?.quantity),
                unitPrice: Boolean(errors?.unitPrice),
                taxRate: Boolean(errors?.taxRate),
              },
            };
          })}
          onDescription={(index, description) =>
            form.setValue(`lineItems.${index}.description`, description, {
              shouldDirty: true,
            })
          }
          onNumber={(index, key, value) =>
            form.setValue(`lineItems.${index}.${key}`, value, {
              shouldDirty: true,
            })
          }
          onAdd={() =>
            lineItems.append({
              description: "",
              quantity: 1,
              unitPrice: 0,
              taxRate: vatFree ? 0 : newLineVatRate(vatRates, watchedLines),
            })
          }
          onRemove={(index) => {
            lineRemoved.current = true;
            lineItems.remove(index);
          }}
        />
        {adminTool && isAdminAdvancedField(field.children.notes) ? (
          <AdminAdvancedFields fieldNames={["notes", "customerId"]}>
            <Div className="flex min-w-0 flex-col gap-4">
              {notesField}
              {!customerId && accountPicker}
            </Div>
          </AdminAdvancedFields>
        ) : (
          notesField
        )}

        <DocumentTotalBar
          label={t("post.widget.total")}
          total={hasIncompleteAmounts ? "" : money(totalCents / 100)}
          breakdown={
            hasIncompleteAmounts
              ? ""
              : `${t("post.widget.net")} ${money((totalCents - vatCents) / 100)} · ${t("post.widget.tax")} ${money(vatCents / 100)}`
          }
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: saveError ? "post.widget.retrySave" : "post.widget.submit",
              loadingText: "post.widget.saving",
            }}
          />
        </DocumentTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

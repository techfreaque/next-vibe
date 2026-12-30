"use client";

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordContext } from "next-vibe/unified-ui/_shared/admin-record-context";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { isAdminAdvancedField } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-field-schema";
import { AdminAdvancedFields } from "next-vibe/unified-ui/widgets/containers/admin-form/advanced-fields";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useContext, useEffect, useMemo, useRef } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";

import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentField, DocumentTotalBar } from "@/finance/document-form";
import vendorDefinition from "@/purchasing/vendor/[vendorId]/get/definition";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { calculateBillLine, summarizeBillLines } from "./amounts";
import { billDateToday, billDueDateFromTerms } from "./dates";
import type definition from "./definition";
import { BillLineEditor } from "./line-editor";

export function BillCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push, replace } = useWidgetNavigation();
  const adminTool = useContext(AdminRecordContext) !== null;
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const billDate = useWatch({ control: form.control, name: "billDate" });
  const dueDate = useWatch({ control: form.control, name: "dueDate" });
  const vendorId = useWatch({ control: form.control, name: "vendorId" });
  const supplierName = form.watch("supplierName");
  const currency = form.watch("currency") ?? "EUR";
  const lines = form.watch("lineItems") ?? [];
  const supplierVatNumber = form.watch("supplierVatNumber");
  const automaticDueTime = useRef<number | undefined>(undefined);
  const appliedVendorId = useRef<string | undefined>(undefined);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  // Vendor endpoints check company membership, so every signed-in member picks.
  const canPickVendor = !user.isPublic;
  const readVendor =
    canPickVendor && isInteractive && !data?.id && Boolean(vendorId);
  const vendorOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { vendorId: vendorId ?? "" },
        queryOptions: { enabled: readVendor },
      },
    }),
    [vendorId, readVendor],
  );
  const vendorRead = useEndpoint(
    vendorDefinition,
    vendorOptions,
    logger,
    user,
  ).read;
  const vendor = vendorRead?.data?.result;
  const activeVendor =
    vendor?.isActive && vendor.companyId === companyId && vendor.id === vendorId
      ? vendor
      : undefined;
  const lineSettlement = supportsLineCentSettlement(currency)
    ? LINE_SETTLEMENT_V1
    : undefined;
  const summary = summarizeBillLines(
    lines.map((line) => calculateBillLine(line, lineSettlement)),
  );
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);

  useEffect(() => {
    if (isInteractive && !data?.id && !billDate) {
      form.setValue("billDate", billDateToday());
    }
  }, [billDate, data?.id, form, isInteractive]);

  useEffect(() => {
    if (vendor && vendor.companyId !== companyId && vendorId === vendor.id) {
      form.setValue("vendorId", undefined, { shouldDirty: true });
      form.setValue("supplierName", undefined, { shouldDirty: true });
      form.setValue("supplierVatNumber", undefined, { shouldDirty: true });
    }
  }, [companyId, form, vendor, vendorId]);

  useEffect(() => {
    if (!activeVendor || appliedVendorId.current === activeVendor.id) {
      return;
    }
    appliedVendorId.current = activeVendor.id;
    form.setValue("supplierName", activeVendor.name, { shouldDirty: true });
    if (!form.getFieldState("supplierVatNumber").isDirty) {
      form.setValue("supplierVatNumber", activeVendor.vatNumber ?? undefined);
    }
    const vendorCurrency = z
      .enum(CurrenciesArr)
      .safeParse(activeVendor.defaultCurrency);
    if (vendorCurrency.success && !form.getFieldState("currency").isDirty) {
      form.setValue("currency", vendorCurrency.data);
    }
  }, [activeVendor, form]);

  const vendorTerms = activeVendor?.defaultPaymentTermsDays;
  const vendorReady = !vendorId || Boolean(activeVendor);
  useEffect(() => {
    if (!isInteractive || data?.id || !vendorReady) {
      return;
    }
    const isManual = form.getFieldState("dueDate").isDirty;
    if (isManual && dueDate === undefined) {
      automaticDueTime.current = undefined;
      form.setValue("dueDate", null, { shouldDirty: true });
      return;
    }
    if (
      isManual ||
      dueDate === null ||
      (dueDate && new Date(dueDate).getTime() !== automaticDueTime.current)
    ) {
      return;
    }

    const suggested = billDueDateFromTerms(billDate, vendorTerms);
    if (suggested && suggested.getTime() !== automaticDueTime.current) {
      automaticDueTime.current = suggested.getTime();
      form.resetField("dueDate", { defaultValue: suggested });
    } else if (!suggested && automaticDueTime.current !== undefined) {
      automaticDueTime.current = undefined;
      form.setValue("dueDate", undefined);
    }
  }, [
    billDate,
    data?.id,
    dueDate,
    form,
    isInteractive,
    vendorReady,
    vendorTerms,
  ]);

  const supplier =
    vendorId && activeVendor
      ? { name: activeVendor.name, email: activeVendor.vatNumber }
      : supplierName
        ? { name: supplierName, email: supplierVatNumber ?? null }
        : undefined;
  const supplierError =
    form.formState.isSubmitted && !vendorId && !supplierName;
  const pickSupplier = (choice: PickedCustomer): void => {
    appliedVendorId.current = undefined;
    form.setValue("vendorId", choice.id, { shouldDirty: true });
    form.setValue("supplierName", choice.name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.resetField("supplierVatNumber");
  };

  // Offered only when it would change the date.
  const suggestedDue = activeVendor
    ? billDueDateFromTerms(billDate, vendorTerms)
    : undefined;
  const applyTerms = (): void => {
    const suggested = billDueDateFromTerms(billDate, vendorTerms);
    if (suggested) {
      automaticDueTime.current = suggested.getTime();
      form.resetField("dueDate", { defaultValue: suggested });
    }
  };

  const viewBill = (billId: string): void => {
    void (async (): Promise<void> => {
      const { default: getDefinition } =
        await import("../[billId]/get/definition");
      replace(getDefinition.GET, { urlPathParams: { billId } });
    })();
  };
  useOpenSaved(data?.id, viewBill);

  const addAnother = (selectedCompanyId: string): void => {
    void (async (): Promise<void> => {
      const { default: createDefinition } = await import("./definition");
      push(createDefinition.POST, { data: { companyId: selectedCompanyId } });
    })();
  };

  if (data?.id) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={`${data.supplierNameResponse} · ${formatMoney(data.total, data.currencyResponse ?? currency, locale)}`}
        >
          {isInteractive && (
            <>
              <Button type="button" size="sm" onClick={() => viewBill(data.id)}>
                {t("post.widget.viewButton")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addAnother(data.companyIdResponse)}
              >
                {t("post.widget.addAnotherButton")}
              </Button>
            </>
          )}
        </ResultBanner>
      </WidgetShell>
    );
  }

  const advancedFields = (
    <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
      {canPickVendor && companyId && (
        <EntityPickerFieldWidget
          fieldName="purchaseOrderId"
          field={withValue(field.children.purchaseOrderId, undefined, null)}
        />
      )}
      <TextFieldWidget
        fieldName="supplierVatNumber"
        field={{
          ...field.children.supplierVatNumber,
          description: undefined,
        }}
      />
      <Div className="min-w-0 @md:col-span-2">
        <TextareaFieldWidget
          fieldName="notes"
          field={{ ...field.children.notes, description: undefined }}
        />
      </Div>
    </Div>
  );

  return (
    <AdminRecordDetail
      wideBody
      title={t("post.title")}
      subtitle={t("post.description")}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        {canPickVendor && isInteractive ? (
          <DocumentField
            label={t("post.widget.supplier")}
            error={
              vendorRead?.isError || (vendor && !activeVendor)
                ? t("post.errors.vendor")
                : supplierError
                  ? t("post.widget.supplierMissing")
                  : undefined
            }
          >
            <CustomerPicker
              partnerRole="supplier"
              companyId={companyId}
              selected={supplier}
              disabled={disabled}
              invalid={supplierError}
              onSelect={pickSupplier}
            />
          </DocumentField>
        ) : (
          <TextFieldWidget
            fieldName="supplierName"
            field={{ ...field.children.supplierName, description: undefined }}
          />
        )}

        <DocumentField label={t("billNumber.label")}>
          <TextFieldWidget
            fieldName="billNumber"
            field={{
              ...field.children.billNumber,
              label: undefined,
              description: undefined,
            }}
          />
        </DocumentField>

        <Div className="flex min-w-0 flex-col gap-1">
          <Div className="grid min-w-0 grid-cols-2 gap-3">
            <DocumentField label={t("billDate.label")}>
              <DateFieldWidget
                fieldName="billDate"
                utcCalendarDay
                localizedDate
                field={{
                  ...field.children.billDate,
                  label: undefined,
                  description: undefined,
                }}
              />
            </DocumentField>
            <DocumentField label={t("dueDate.label")}>
              <DateFieldWidget
                fieldName="dueDate"
                utcCalendarDay
                localizedDate
                field={{
                  ...field.children.dueDate,
                  schema: dateSchema.optional(),
                  label: undefined,
                  description: undefined,
                }}
              />
            </DocumentField>
          </Div>
          {suggestedDue &&
            dueDate &&
            new Date(dueDate).getTime() !== suggestedDue.getTime() && (
              <Button
                type="button"
                size="sm"
                variant="link"
                className="self-start px-0"
                disabled={disabled || !billDate}
                onClick={applyTerms}
              >
                {t("post.widget.terms")}
              </Button>
            )}
        </Div>

        <BillLineEditor money={money} lineSettlement={lineSettlement} />

        {form.formState.isSubmitted && summary.exceedsLimit && (
          <P role="alert" className="text-sm text-destructive">
            {t("post.errors.amounts")}
          </P>
        )}
        {summary.valid && summary.total > 0 && (
          <P className="text-xs text-muted-foreground">
            {t("post.widget.supplierTotalReview")}
          </P>
        )}
        <DocumentTotalBar
          stickyOnPhone
          label={t("post.widget.total")}
          total={summary.valid ? money(summary.total) : ""}
          breakdown={
            summary.valid
              ? [
                  `${t("post.widget.net")} ${money(summary.subtotal)}`,
                  ...[...summary.taxByRate]
                    .toSorted(([left], [right]) => left - right)
                    .map(
                      ([rate, amount]) =>
                        `${t("post.widget.tax")} ${formatPercent(rate, locale)} ${money(amount)}`,
                    ),
                ].join(" · ")
              : ""
          }
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" }}
          />
        </DocumentTotalBar>
        <AdminFormMore
          title={t("currency.label")}
          expanded={Boolean(form.formState.errors.currency)}
        >
          <DocumentField label={t("currency.label")}>
            <SelectFieldWidget
              fieldName="currency"
              field={{
                ...field.children.currency,
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>
        </AdminFormMore>
        {adminTool && isAdminAdvancedField(field.children.notes) ? (
          <AdminAdvancedFields fieldNames={["notes", "purchaseOrderId"]}>
            {advancedFields}
          </AdminAdvancedFields>
        ) : (
          advancedFields
        )}
      </Div>
    </AdminRecordDetail>
  );
}

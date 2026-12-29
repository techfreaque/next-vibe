"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PartnerIdPicker } from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { ProductDocumentLines } from "@/finance/product-document-lines";
import { useWarehouseName } from "@/inventory/_shared/record-names";

import {
  purchaseLine,
  purchaseLinePreview,
  PurchaseLinesTotalBar,
} from "../lines-total";
import type definition from "./definition";

export function OrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();

  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const form = useWidgetForm<typeof definition.POST>();
  const errors = form?.formState.errors;
  const companyId = form?.watch("companyId");
  const vendorId = form?.watch("vendorId");
  const warehouseName = useWarehouseName(
    form?.watch("deliveryWarehouseId"),
    companyId,
  );
  const lines = form?.watch("lines") ?? [];
  const currency = form?.watch("currency") ?? "EUR";
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);

  const openOrder = (): void => {
    const id = data?.result?.id;
    if (!id) {
      return;
    }
    void import("../[poId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { poId: id } }),
    );
  };

  useOpenSaved(data?.result?.id, openOrder);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderCreate.post.widget.backToList")}
    </Button>
  ) : undefined;

  const result = data?.result;
  if (result !== undefined) {
    return (
      <AdminForm
        title={result.poNumber}
        backButton={backButton}
        primaryAction={
          <Button type="button" onClick={openOrder}>
            {t("orderCreate.post.widget.viewOrder")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderCreate.post.success.title")}
          message={t("orderCreate.post.widget.nextStep")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminRecordDetail
      wideBody
      title={t("orderCreate.post.title")}
      subtitle={t("orderCreate.post.widget.subtitle")}
      backButton={backButton}
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        {interactive ? (
          <DocumentField
            label={t("orderCreate.post.widget.sectionSupplier")}
            error={errors?.vendorId?.message}
          >
            <PartnerIdPicker
              partnerRole="supplier"
              companyId={companyId}
              partnerId={vendorId}
              disabled={disabled}
              invalid={Boolean(errors?.vendorId)}
              onSelect={(id) =>
                form?.setValue("vendorId", id, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </DocumentField>
        ) : (
          <EntityPickerFieldWidget
            fieldName="vendorId"
            field={field.children.vendorId}
          />
        )}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
          <DateFieldWidget
            fieldName="expectedDeliveryDate"
            utcCalendarDay
            field={withValue(
              field.children.expectedDeliveryDate,
              undefined,
              null,
            )}
          />
          <EntityPickerFieldWidget
            showPrefilled
            selectedLabel={warehouseName}
            fieldName="deliveryWarehouseId"
            field={field.children.deliveryWarehouseId}
            listData={companyId ? { companyId } : undefined}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
        </Div>
        <ProductDocumentLines
          lines={lines}
          errors={Array.isArray(errors?.lines) ? errors.lines : undefined}
          companyId={companyId}
          disabled={disabled}
          money={money}
          lineTotal={(line) => purchaseLinePreview(line).lineTotal}
          onChange={(next, typed) =>
            form?.setValue("lines", next.map(purchaseLine), {
              shouldDirty: typed,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />
        <TextareaFieldWidget
          fieldName="notes"
          field={withValue(field.children.notes, undefined, null)}
        />
        <PurchaseLinesTotalBar lines={lines} money={money}>
          <Div className="flex flex-wrap gap-2">
            {navigation.canGoBack && (
              <Button
                type="button"
                variant="outline"
                onClick={() => navigation.pop()}
              >
                {t("orderCreate.post.widget.cancel")}
              </Button>
            )}
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "orderCreate.post.widget.submit" }}
            />
          </Div>
        </PurchaseLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

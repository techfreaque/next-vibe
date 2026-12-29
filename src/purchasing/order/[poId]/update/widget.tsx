"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { PartnerIdPicker } from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { ProductDocumentLines } from "@/finance/product-document-lines";
import warehouseGetDefinition from "@/inventory/warehouse/[warehouseId]/get/definition";

import { PurchaseOrderStatus } from "../../../enum";
import {
  purchaseLine,
  purchaseLinePreview,
  PurchaseLinesTotalBar,
} from "../../lines-total";
import { useSupplierPrices } from "../../use-supplier-prices";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function OrderUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const poId = form?.watch("poId") ?? "";

  // Load the saved order so the form opens with its current values.
  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { poId },
        queryOptions: { enabled: poId !== "" },
      },
    }),
    [poId],
  );
  const read = useEndpoint(getDefinition, getOptions, logger, user).read;
  const order = read?.data?.result;
  const deliveryWarehouseId = order?.deliveryWarehouseId ?? "";
  const warehouseOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { warehouseId: deliveryWarehouseId },
        queryOptions: { enabled: deliveryWarehouseId !== "" },
      },
    }),
    [deliveryWarehouseId],
  );
  const deliveryWarehouseName = useEndpoint(
    warehouseGetDefinition,
    warehouseOptions,
    logger,
    user,
  ).read?.data?.result?.name;
  const orderCompanyId = order?.companyId;
  const companyListData = useMemo(
    () => (orderCompanyId ? { companyId: orderCompanyId } : undefined),
    [orderCompanyId],
  );

  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!order || !form || filledFor.current === order.id) {
      return;
    }
    filledFor.current = order.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("vendorId", order.vendorId, opts);
    form.setValue("currency", order.currency, opts);
    form.setValue(
      "expectedDeliveryDate",
      order.expectedDeliveryDate ?? undefined,
      opts,
    );
    form.setValue(
      "deliveryWarehouseId",
      order.deliveryWarehouseId ?? undefined,
      opts,
    );
    form.setValue("notes", order.notes ?? undefined, opts);
    form.setValue(
      "lines",
      order.lines.map((line) => ({
        productId: line.productId ?? undefined,
        description: line.description,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
      })),
      opts,
    );
  }, [order, form]);

  const errors = form?.formState.errors;
  const lines = form?.watch("lines") ?? [];
  const currency = form?.watch("currency") ?? order?.currency ?? "EUR";
  const listPrice = useSupplierPrices({
    companyId: orderCompanyId,
    vendorId: form?.watch("vendorId"),
    lines,
    currency,
  });
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderUpdate.patch.widget.backToPO")}
    </Button>
  ) : undefined;

  const subtitle = order
    ? [order.poNumber, order.vendorName].filter(Boolean).join(" · ")
    : undefined;

  if (data?.result !== undefined) {
    return (
      <AdminForm
        title={t("orderUpdate.patch.widget.title")}
        description={subtitle}
        backButton={backButton}
        primaryAction={
          navigation.canGoBack ? (
            <Button type="button" onClick={() => navigation.pop()}>
              {t("orderUpdate.patch.widget.backToPO")}
            </Button>
          ) : null
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderUpdate.patch.success.title")}
          message={t("orderUpdate.patch.success.description")}
        />
      </AdminForm>
    );
  }

  const editable = !order || order.status === PurchaseOrderStatus.DRAFT;
  if ((poId !== "" && !order && read?.isLoading) || !editable) {
    return (
      <AdminForm
        title={t("orderUpdate.patch.widget.title")}
        description={subtitle}
        backButton={backButton}
        primaryAction={null}
      >
        {editable ? (
          <LoadingBlock />
        ) : (
          <ResultBanner
            variant="warning"
            title={t("orderUpdate.patch.widget.lockedTitle")}
            message={t("orderUpdate.patch.widget.lockedMessage")}
          />
        )}
      </AdminForm>
    );
  }

  return (
    <AdminRecordDetail
      wideBody
      title={t("orderUpdate.patch.widget.title")}
      subtitle={subtitle}
      backButton={backButton}
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        {interactive ? (
          <DocumentField
            label={t("orderCreate.post.widget.sectionSupplier")}
            error={errors?.vendorId?.message}
          >
            <PartnerIdPicker
              partnerRole="supplier"
              companyId={orderCompanyId}
              partnerId={form?.watch("vendorId")}
              knownName={order?.vendorName}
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
            listData={companyListData}
            selectedLabel={order?.vendorName ?? undefined}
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
            fieldName="deliveryWarehouseId"
            field={field.children.deliveryWarehouseId}
            listData={companyListData}
            selectedLabel={deliveryWarehouseName}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
        </Div>
        <ProductDocumentLines
          startWithLine={false}
          lines={lines}
          errors={Array.isArray(errors?.lines) ? errors.lines : undefined}
          companyId={orderCompanyId}
          disabled={disabled}
          money={money}
          listPrice={listPrice}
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
        <PurchaseLinesTotalBar
          lines={lines}
          money={money}
          listPrice={listPrice}
        >
          <Div className="flex flex-wrap gap-2">
            {navigation.canGoBack && (
              <Button
                type="button"
                variant="outline"
                onClick={() => navigation.pop()}
              >
                {t("orderUpdate.patch.widget.cancel")}
              </Button>
            )}
            <SubmitButtonWidget<typeof definition.PATCH>
              disabled={lines.some(
                (line) =>
                  listPrice(line) === null && line.unitPrice === undefined,
              )}
              field={{ text: "orderUpdate.patch.widget.save" }}
            />
          </Div>
        </PurchaseLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

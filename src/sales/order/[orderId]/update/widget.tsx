"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { PartnerIdPicker } from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { useListPrices } from "@/finance/list-prices";
import { ProductDocumentLines } from "@/finance/product-document-lines";

import { SalesOrderStatus } from "../../../enum";
import { useSalesOrder } from "../../shared/action-confirm";
import {
  salesLine,
  salesLinePreview,
  SalesLinesTotalBar,
} from "../../shared/lines-total";
import type definition from "./definition";

export function SalesOrderUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const orderId = form?.watch("orderId") ?? "";
  const { order, loading } = useSalesOrder(orderId);
  const companyId = order?.companyId;
  const listData = useMemo(
    () => (companyId ? { companyId } : undefined),
    [companyId],
  );

  // Open the form with the saved values.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!order || !form || filledFor.current === order.id) {
      return;
    }
    filledFor.current = order.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("partnerId", order.partnerId, opts);
    form.setValue(
      "deliveryPartnerId",
      order.deliveryPartnerId ?? undefined,
      opts,
    );
    form.setValue("warehouseId", order.warehouseId ?? undefined, opts);
    form.setValue("projectId", order.projectId ?? undefined, opts);
    form.setValue("commitmentDate", order.commitmentDate ?? undefined, opts);
    form.setValue(
      "paymentTermsDays",
      order.paymentTermsDays ?? undefined,
      opts,
    );
    form.setValue(
      "customerReference",
      order.customerReference ?? undefined,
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
        discountPercent: line.discountPercent,
        taxRate: line.taxRate,
      })),
      opts,
    );
  }, [order, form]);

  const back = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.canGoBack && navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderUpdate.widget.back")}
    </Button>
  );
  const subtitle = order
    ? [order.orderNumber, order.partnerName].filter(Boolean).join(" · ")
    : undefined;

  const lines = form?.watch("lines") ?? [];
  const currency = order?.currency;
  const listPrice = useListPrices({
    companyId,
    partnerId: form?.watch("partnerId"),
    currency: currency,
    lines,
  });

  if (data?.order !== undefined) {
    const openOrder = (): void => {
      if (navigation.canGoBack) {
        navigation.pop();
        return;
      }
      void import("../get/definition").then((def) =>
        navigation.replace(def.default.GET, { urlPathParams: { orderId } }),
      );
    };
    return (
      <AdminForm
        title={t("orderUpdate.title")}
        description={subtitle}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={openOrder}>
            {t("orderCreate.widget.openOrder")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderUpdate.success.title")}
          message={t("orderUpdate.success.description")}
        />
      </AdminForm>
    );
  }

  const editable = !order || order.status === SalesOrderStatus.DRAFT;
  if ((orderId !== "" && !order && loading) || !editable) {
    return (
      <AdminForm
        title={t("orderUpdate.title")}
        description={subtitle}
        backButton={back}
        primaryAction={null}
      >
        {editable ? (
          <LoadingBlock />
        ) : (
          <ResultBanner
            variant="warning"
            title={t("errors.conflict.title")}
            message={t("orderUpdate.widget.blocked")}
          />
        )}
      </AdminForm>
    );
  }

  const errors = form?.formState.errors;
  const money = (amount: number): string =>
    currency
      ? formatMoney(amount, currency, locale)
      : formatMoneyAmount(amount, locale);
  return (
    <AdminRecordDetail
      wideBody
      title={t("orderUpdate.title")}
      subtitle={subtitle}
      backButton={back}
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        {interactive ? (
          <DocumentField
            label={t("fields.partnerId.label")}
            error={errors?.partnerId?.message}
          >
            <PartnerIdPicker
              companyId={companyId}
              partnerId={form?.watch("partnerId")}
              knownName={order?.partnerName}
              disabled={disabled}
              invalid={Boolean(errors?.partnerId)}
              onSelect={(id) =>
                form?.setValue("partnerId", id, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </DocumentField>
        ) : (
          <EntityPickerFieldWidget
            fieldName="partnerId"
            field={field.children.partnerId}
            listData={listData}
          />
        )}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
          <DateFieldWidget
            fieldName="commitmentDate"
            utcCalendarDay
            field={withValue(field.children.commitmentDate, undefined, null)}
          />
          <TextFieldWidget
            fieldName="customerReference"
            field={withValue(field.children.customerReference, undefined, null)}
          />
          <NumberFieldWidget
            fieldName="paymentTermsDays"
            presentation="quantity"
            field={withValue(field.children.paymentTermsDays, undefined, null)}
          />
          <EntityPickerFieldWidget
            fieldName="deliveryPartnerId"
            field={field.children.deliveryPartnerId}
            listData={listData}
          />
          <EntityPickerFieldWidget
            fieldName="projectId"
            field={field.children.projectId}
            listData={listData}
            selectedLabel={order?.projectName ?? undefined}
          />
          <EntityPickerFieldWidget
            fieldName="warehouseId"
            field={field.children.warehouseId}
            listData={listData}
            selectedLabel={order?.warehouseName ?? undefined}
          />
        </Div>
        <ProductDocumentLines
          startWithLine={false}
          selling
          lines={lines}
          errors={Array.isArray(errors?.lines) ? errors.lines : undefined}
          companyId={companyId}
          disabled={disabled}
          listPrice={listPrice}
          money={money}
          lineTotal={(line) => salesLinePreview(line, currency).lineTotal}
          onChange={(next, typed) =>
            form?.setValue("lines", next.map(salesLine), {
              shouldDirty: typed,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />
        <TextareaFieldWidget
          fieldName="notes"
          field={withValue(field.children.notes, undefined, null)}
        />
        <SalesLinesTotalBar
          lines={lines}
          currency={currency}
          listPrice={listPrice}
        >
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "orderUpdate.widget.submit" }}
          />
        </SalesLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

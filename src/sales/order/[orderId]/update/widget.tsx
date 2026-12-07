"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { PartnerRoleFilter } from "@/contacts/enum";

import { SalesOrderStatus } from "../../../enum";
import { useSalesOrder } from "../../action-confirm";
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
  const orderId = form?.watch("orderId") ?? "";
  const { order, loading } = useSalesOrder(orderId);
  const companyId = order?.companyId;
  const listData = useMemo(
    () => (companyId ? { companyId } : undefined),
    [companyId],
  );
  const customerListData = useMemo(
    () =>
      companyId ? { companyId, role: PartnerRoleFilter.CUSTOMER } : undefined,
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

  if (data?.order !== undefined) {
    return (
      <AdminForm
        title={t("orderUpdate.title")}
        description={subtitle}
        backButton={back}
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
  return (
    <AdminForm
      title={t("orderUpdate.title")}
      description={subtitle}
      backButton={back}
      primaryAction={
        editable ? (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "orderUpdate.widget.submit" }}
          />
        ) : null
      }
    >
      {orderId !== "" && !order && loading ? (
        <LoadingBlock />
      ) : !editable ? (
        <ResultBanner
          variant="warning"
          title={t("errors.conflict.title")}
          message={t("orderUpdate.widget.blocked")}
        />
      ) : (
        <>
          <FormAlertWidget field={{}} />
          <AdminFormSection title={t("orderGet.widget.customer")} columns={2}>
            <EntityPickerFieldWidget
              fieldName="partnerId"
              field={field.children.partnerId}
              listData={customerListData}
            />
            <EntityPickerFieldWidget
              fieldName="deliveryPartnerId"
              field={field.children.deliveryPartnerId}
              listData={listData}
            />
            <TextFieldWidget
              fieldName="customerReference"
              field={withValue(
                field.children.customerReference,
                undefined,
                null,
              )}
            />
            <NumberFieldWidget
              fieldName="paymentTermsDays"
              field={withValue(
                field.children.paymentTermsDays,
                undefined,
                null,
              )}
            />
          </AdminFormSection>
          <AdminFormSection
            title={t("orderGet.widget.deliveryDetails")}
            columns={2}
          >
            <EntityPickerFieldWidget
              fieldName="warehouseId"
              field={field.children.warehouseId}
              listData={listData}
              selectedLabel={order?.warehouseName ?? undefined}
            />
            <DateFieldWidget
              fieldName="commitmentDate"
              utcCalendarDay
              field={withValue(field.children.commitmentDate, undefined, null)}
            />
            <Div className="@lg:col-span-2">
              <TextareaFieldWidget
                fieldName="notes"
                field={withValue(field.children.notes, undefined, null)}
              />
            </Div>
          </AdminFormSection>
        </>
      )}
    </AdminForm>
  );
}

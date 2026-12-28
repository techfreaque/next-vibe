"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo, useState } from "react";
import { z } from "zod";

import productList from "@/products/catalog/list/definition";

import { PurchaseOrderStatus } from "../../../enum";

import detailDefinition from "../../[poId]/get/definition";
import type definition from "./definition";

const productSelection = z.object({ id: z.uuid(), name: z.string() });

export function OrderLineAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();

  const result = data?.result;
  const form = useWidgetForm<typeof definition.POST>();
  const poId = form.watch("poId");
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { poId: poId ?? "" },
        queryOptions: { enabled: interactive && !!poId && !result },
      },
    }),
    [poId, interactive, result],
  );
  const order = useEndpoint(detailDefinition, options, logger, user).read?.data
    ?.result;
  const currentOrder = order?.id === poId ? order : undefined;
  const currency = result?.currency ?? currentOrder?.currency;
  const companyId = currentOrder?.companyId;
  const canEdit = currentOrder?.status === PurchaseOrderStatus.DRAFT;
  const [chosen, setChosen] = useState<{ id: string; name: string }>();
  const productId = form.watch("productId");
  const selected = chosen?.id === productId ? chosen : undefined;
  const pickProduct = (): void => {
    if (!companyId) {
      return;
    }
    navigation.push(productList.GET, {
      data: { filters: { companyId, isActive: true } },
      renderInModal: true,
      pickerLabelField: "name",
      pickerCallback: (record) => {
        const picked = productSelection.safeParse(record);
        if (!picked.success) {
          return;
        }
        const description = form.getValues("itemDescription");
        if (!description || description === selected?.name) {
          form.setValue("itemDescription", picked.data.name, {
            shouldDirty: true,
            shouldValidate: true,
          });
        }
        form.setValue("productId", picked.data.id, { shouldDirty: true });
        setChosen(picked.data);
      },
    });
  };

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderLineAdd.post.widget.backToOrder")}
    </Button>
  ) : undefined;

  const subtitle = currentOrder
    ? [currentOrder.poNumber, currentOrder.vendorName]
        .filter(Boolean)
        .join(" · ")
    : t("orderLineAdd.post.description");

  if (result !== undefined) {
    return (
      <AdminForm
        title={t("orderLineAdd.post.title")}
        description={subtitle}
        backButton={backButton}
        primaryAction={
          navigation.canGoBack ? (
            <Button type="button" onClick={() => navigation.pop()}>
              {t("orderLineAdd.post.widget.backToOrder")}
            </Button>
          ) : null
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderLineAdd.post.widget.lineAdded")}
          message={t("orderLineAdd.post.success.description")}
        >
          <DetailGrid columns={3}>
            <DetailField
              label={t("orderLineAdd.post.response.subtotal")}
              value={formatMoney(result.subtotal, result.currency, locale)}
            />
            <DetailField
              label={t("orderLineAdd.post.response.taxAmount")}
              value={formatMoney(result.taxAmount, result.currency, locale)}
            />
            <DetailField
              label={t("orderLineAdd.post.response.total")}
              value={formatMoney(result.total, result.currency, locale)}
            />
          </DetailGrid>
        </ResultBanner>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("orderLineAdd.post.title")}
      description={subtitle}
      backButton={backButton}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        canEdit ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "orderLineAdd.post.title" }}
          />
        ) : null
      }
    >
      <AdminFormSection title={t("orderLineAdd.post.titleShort")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="poId"
          field={{
            ...field.children.poId,
            hidden: false,
            className: "@lg:col-span-2",
          }}
          listData={{ eligibleStatuses: [PurchaseOrderStatus.DRAFT] }}
          selectedLabel={currentOrder?.poNumber}
          onValueChange={() => {
            form.reset({
              poId: form.getValues("poId"),
              itemDescription: "",
            });
            setChosen(undefined);
          }}
        />
        {currentOrder && !canEdit && (
          <Div className="@lg:col-span-2">
            <ResultBanner
              variant="warning"
              title={t("orderLineAdd.post.errors.conflict.title")}
              message={t("orderLineAdd.post.errors.conflict.description")}
            />
          </Div>
        )}
        {interactive && canEdit && (
          <Div className="flex flex-wrap items-center gap-2 @lg:col-span-2">
            <Button type="button" variant="outline" onClick={pickProduct}>
              {selected?.name ?? t("orderLineAdd.post.widget.productSearch")}
            </Button>
            {selected && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  form.setValue("productId", undefined, { shouldDirty: true });
                  if (form.getValues("itemDescription") === selected.name) {
                    form.setValue("itemDescription", "", { shouldDirty: true });
                  }
                  setChosen(undefined);
                }}
              >
                {t("orderLineAdd.post.widget.clearProduct")}
              </Button>
            )}
          </Div>
        )}
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="itemDescription"
            field={withValue(field.children.itemDescription, undefined, null)}
          />
        </Div>
        <NumberFieldWidget
          fieldName="quantity"
          presentation="quantity"
          field={withValue(field.children.quantity, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="unitPrice"
          presentation="money"
          currency={currency}
          field={withValue(field.children.unitPrice, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="taxRate"
          presentation="percent"
          field={withValue(field.children.taxRate, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}

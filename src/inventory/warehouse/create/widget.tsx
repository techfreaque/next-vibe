"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { scopedTranslation as productTranslation } from "@/products/catalog/create/i18n";
import { ProductType } from "@/products/enum";

import {
  InventoryFormPage,
  InventoryWriteResult,
} from "../../_shared/inventory-form-page";
import { scopedTranslation as dashboardTranslation } from "../../dashboard/i18n";
import type definition from "./definition";

export function InventoryWarehouseCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>()?.result;
  const locale = useWidgetLocale();
  const { t: dashboardT } = dashboardTranslation.scopedT(locale);
  const { t: productT } = productTranslation.scopedT(locale);
  const openProduct = (): void => {
    if (result) {
      void import("@/products/catalog/create/definition").then(
        ({ default: create }) =>
          navigation.push(create.POST, {
            data: {
              details: {
                companyId: result.companyId,
                openingWarehouseId: result.id,
                type: ProductType.PHYSICAL,
                unit: productT("opening.piece"),
              },
            },
          }),
      );
    }
  };
  const openWarehouse = (): void => {
    if (!result) {
      return;
    }
    void import("../[warehouseId]/get/definition").then(({ default: get }) =>
      navigation.push(get.GET, { urlPathParams: { warehouseId: result.id } }),
    );
  };
  const createAnother = (): void => {
    void import("./definition").then(({ default: write }) =>
      navigation.push(write.POST, {
        data: result ? { companyId: result.companyId } : undefined,
      }),
    );
  };
  const openList = (): void => {
    void import("../list/definition").then(({ default: list }) =>
      navigation.push(list.GET),
    );
  };

  return (
    <InventoryFormPage
      title={t("warehouseCreate.post.titleShort")}
      subtitle={t("warehouseCreate.post.description")}
      backLabel={t("warehouseCreate.post.widget.backToList")}
      onBackFallback={openList}
      result={
        result ? (
          <InventoryWriteResult
            title={t("warehouseCreate.post.success.title")}
            message={result.name}
            primary={
              result.isActive
                ? {
                    label: dashboardT("get.actions.createProduct"),
                    onClick: openProduct,
                  }
                : {
                    label: t("warehouseCreate.post.widget.openWarehouse"),
                    onClick: openWarehouse,
                  }
            }
            secondary={[
              ...(result.isActive
                ? [
                    {
                      label: t("warehouseCreate.post.widget.openWarehouse"),
                      onClick: openWarehouse,
                    },
                  ]
                : []),
              {
                label: t("warehouseCreate.post.widget.createAnother"),
                onClick: createAnother,
              },
            ]}
          />
        ) : undefined
      }
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text: "warehouseCreate.post.title" as const,
            className: "min-h-10 px-6",
          }}
        />
      }
    >
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={field.children.companyId}
      />
      <TextFieldWidget
        fieldName="name"
        field={withValue(field.children.name, undefined, null)}
      />
      <AdminFormSection
        title={t("warehouseCreate.post.widget.additionalDetails")}
        columns={2}
        collapsible
        defaultOpen={false}
      >
        <TextFieldWidget
          fieldName="code"
          field={withValue(field.children.code, undefined, null)}
        />
        <TextFieldWidget
          fieldName="address"
          field={withValue(field.children.address, undefined, null)}
        />
        <SelectFieldWidget
          fieldName="negativeStockPolicy"
          field={field.children.negativeStockPolicy}
        />
        <BooleanFieldWidget
          fieldName="isDefault"
          field={withValue(field.children.isDefault, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="isActive"
          field={withValue(field.children.isActive, undefined, null)}
        />
      </AdminFormSection>
    </InventoryFormPage>
  );
}

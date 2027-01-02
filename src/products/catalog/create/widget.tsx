"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useCallback, useEffect, useState } from "react";
import { useFieldArray } from "react-hook-form";

import { useCompanyInvoiceAction } from "@/companies/_shared/company-invoice-action";
import warehouseList from "@/inventory/warehouse/list/definition";
import categoryDefinition from "@/products/category/[categoryId]/get/definition";

import { ProductType } from "../../enum";
import { ProductVatField } from "../product-vat-field";
import type definition from "./definition";

export function CatalogCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const { push: navigate, replace, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const currency = form.watch("details.currency") || "EUR";
  const isSubscription = form.watch("details.isSubscription");
  const companyId = form.watch("details.companyId");
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const { setValue, getValues, setError } = form;
  const variants = useFieldArray({ control: form.control, name: "variants" });
  const hasVariants = variants.fields.length !== 0;
  const variantNameError = t("variants.nameError");
  const response = useWidgetResponse();
  const warehouseErrorMessage = t("opening.warehouseError");
  const quantityErrorMessage = t("opening.quantityError");
  const warehouseError =
    response?.success === false && response.message === warehouseErrorMessage;
  const invalidVariantNames =
    response?.success === false && response.message === variantNameError;
  useEffect(() => {
    if (!invalidVariantNames) {
      return;
    }
    const names = new Set<string>();
    for (const [index, { name }] of (getValues("variants") ?? []).entries()) {
      const normalized = name.trim().toLowerCase();
      if (
        names.has(normalized) ||
        getValues("details.name").length + name.length + 3 > 255
      ) {
        setError(`variants.${index}.name`, { message: variantNameError });
      }
      names.add(normalized);
    }
  }, [getValues, invalidVariantNames, setError, variantNameError]);
  const openingQuantityError =
    response?.success === false && response.message === quantityErrorMessage;
  useEffect(() => {
    if (warehouseError) {
      setError("details.openingWarehouseId", {
        message: warehouseErrorMessage,
      });
    }
    if (openingQuantityError) {
      setError("details.openingQuantity", { message: quantityErrorMessage });
    }
  }, [
    openingQuantityError,
    quantityErrorMessage,
    setError,
    warehouseError,
    warehouseErrorMessage,
  ]);
  useEffect(() => {
    if (interactive && !getValues("details.type")) {
      setValue("details.type", ProductType.PHYSICAL);
    }
  }, [getValues, interactive, setValue]);
  const type = form.watch("details.type");
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [stockEntry] = useState(
    () => getValues("details.type") === ProductType.PHYSICAL,
  );
  const hasOpeningStock = Boolean(
    companyId && type === ProductType.PHYSICAL && !hasVariants,
  );
  const request = companyId ? { companyId, activeOnly: true } : undefined;
  const warehouseQuery = useApiQuery({
    endpoint: warehouseList.GET,
    requestData: request ?? {},
    options: { enabled: interactive && hasOpeningStock },
    logger,
    user,
  });
  const categoryId = form.watch("details.categoryId");
  const categoryQuery = useApiQuery({
    endpoint: categoryDefinition.GET,
    urlPathParams: { categoryId: categoryId ?? "" },
    options: { enabled: interactive && Boolean(categoryId) },
    logger,
    user,
  });
  const selectedCategoryName = categoryQuery.isLoadingFresh
    ? undefined
    : categoryQuery.data?.name;
  const availableWarehouses = warehouseQuery.data?.warehouses;
  useEffect(() => {
    if (!hasOpeningStock) {
      setValue("details.openingQuantity", undefined);
      setValue("details.openingWarehouseId", undefined);
      return;
    }
    if (!availableWarehouses) {
      return;
    }
    const selected = getValues("details.openingWarehouseId");
    if (!availableWarehouses.some(({ id }) => id === selected)) {
      setValue(
        "details.openingWarehouseId",
        (
          availableWarehouses.find(({ isDefault }) => isDefault) ??
          (availableWarehouses.length === 1
            ? availableWarehouses[0]
            : undefined)
        )?.id,
      );
    }
  }, [availableWarehouses, getValues, hasOpeningStock, setValue]);
  const setVat = useCallback(
    (rate: number, typed: boolean): void =>
      setValue("details.defaultTaxRate", rate, { shouldDirty: typed }),
    [setValue],
  );
  const back = canGoBack ? (
    <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
      <ChevronLeft className="size-4" aria-hidden="true" />
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  const handleViewProduct = (productId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[productId]/get/definition");
      replace(def.default.GET, { urlPathParams: { productId } });
    })();
  };

  const handleBrowse = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../list/definition");
      navigate(def.default.GET, {
        data: { filters: { companyId } },
      });
    })();
  };

  const result = data?.result;
  const canStartInvoice =
    interactive && Boolean(result?.companyId && result.openingWarehouseId);
  const invoice = useCompanyInvoiceAction(
    result?.companyId,
    result && result.defaultTaxRate !== undefined
      ? [
          {
            productId: result.id,
            description: result.name,
            quantity: 1,
            taxRate: result.defaultTaxRate ?? 0,
          },
        ]
      : undefined,
  );

  if (result?.id) {
    const viewStock = (): void => {
      void import("@/inventory/stock/list/definition").then(
        ({ default: stock }) =>
          replace(stock.GET, {
            data: {
              companyId: result.companyId ?? companyId,
              productId: result.id,
              warehouseId: result.openingWarehouseId,
            },
          }),
      );
    };
    return (
      <AdminForm
        title={result.name}
        overrideTitle
        backButton={back}
        secondaryActions={
          <Div className="flex flex-wrap gap-2">
            {result.openingWarehouseId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleViewProduct(result.id)}
              >
                {t("post.widget.viewProduct")}
              </Button>
            )}
            {canStartInvoice && (
              <Button type="button" variant="outline" onClick={viewStock}>
                {t("opening.viewStock")}
              </Button>
            )}
            {!result.variants && (
              <Button type="button" variant="outline" onClick={handleBrowse}>
                {t("post.widget.backToList")}
              </Button>
            )}
          </Div>
        }
        primaryAction={
          <Button
            type="button"
            onClick={
              canStartInvoice
                ? invoice.open
                : result.openingWarehouseId
                  ? viewStock
                  : result.variants
                    ? handleBrowse
                    : () => handleViewProduct(result.id)
            }
          >
            {canStartInvoice
              ? invoice.label
              : t(
                  result.openingWarehouseId
                    ? "opening.viewStock"
                    : result.variants
                      ? "post.widget.backToList"
                      : "post.widget.viewProduct",
                )}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={
            result.variants
              ? t("variants.saved", {
                  count: formatQuantity(result.variants.length, locale),
                })
              : result.openingQuantity === undefined
                ? t("post.success.description")
                : t("opening.saved", {
                    quantity: formatQuantity(result.openingQuantity, locale),
                  })
          }
        />
        {result.variants && (
          <SectionGroup title={t("variants.title")}>
            <DetailGrid columns={2}>
              {result.variants.map((variant) => (
                <DetailField
                  key={variant.id}
                  label={variant.name}
                  value={
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleViewProduct(variant.id)}
                    >
                      {formatMoney(variant.price, currency, locale)}
                    </Button>
                  }
                />
              ))}
            </DetailGrid>
          </SectionGroup>
        )}
      </AdminForm>
    );
  }

  const variantFields = field.children.variants.child.children;
  const addVariant = { name: "", price: Number.NaN };
  const fields = field.children.details.children;
  const categoryPicker = (
    <EntityPickerFieldWidget
      fieldName="details.categoryId"
      field={fields.categoryId}
      listData={companyId ? { filters: { companyId } } : undefined}
      selectedLabel={selectedCategoryName}
      showPrefilled
    />
  );
  return (
    <AdminForm
      title={t("post.title")}
      description={stockEntry ? undefined : t("post.description")}
      stickyPrimaryAction
      alert={
        warehouseError || openingQuantityError || invalidVariantNames ? (
          <></>
        ) : undefined
      }
      backButton={back}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.widget.save" }}
        />
      }
    >
      <Div className="flex min-w-0 flex-col gap-4">
        <TextFieldWidget
          fieldName="details.name"
          field={withValue(
            {
              ...fields.name,
              description: undefined,
              placeholder: stockEntry
                ? "opening.nameExample"
                : fields.name.placeholder,
            },
            undefined,
            null,
          )}
        />
        {!stockEntry && (
          <>
            <EntityPickerFieldWidget
              fieldName="details.companyId"
              field={fields.companyId}
            />
            <SelectFieldWidget
              fieldName="details.type"
              field={withValue(fields.type, undefined, null)}
            />
          </>
        )}
        {interactive &&
          (hasVariants ? (
            <SectionGroup title={t("variants.title")}>
              <Div className="flex min-w-0 flex-col gap-3">
                {variants.fields.map(({ id }, index) => (
                  <Div
                    key={id}
                    className="grid min-w-0 grid-cols-2 items-start gap-2"
                  >
                    <TextFieldWidget
                      fieldName={`variants.${index}.name`}
                      field={withValue(variantFields.name, undefined, null)}
                    />
                    <NumberFieldWidget
                      fieldName={`variants.${index}.price`}
                      presentation="money"
                      currency={currency}
                      field={withValue(variantFields.price, undefined, null)}
                    />
                    {variants.fields.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={disabled}
                        onClick={() => variants.remove(index)}
                      >
                        {t("variants.remove")}
                      </Button>
                    )}
                  </Div>
                ))}
                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || variants.fields.length >= 50}
                    onClick={() => variants.append(addVariant)}
                  >
                    {t("variants.addMore")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={disabled}
                    onClick={() => variants.replace([])}
                  >
                    {t("variants.single")}
                  </Button>
                </Div>
              </Div>
            </SectionGroup>
          ) : (
            <Button
              type="button"
              className="self-start"
              variant="outline"
              disabled={
                disabled || (form.watch("details.openingQuantity") ?? 0) > 0
              }
              onClick={() => {
                if (getValues("details.basePrice") === undefined) {
                  setValue("details.basePrice", 0);
                }
                variants.append([addVariant, addVariant]);
              }}
            >
              {t("variants.add")}
            </Button>
          ))}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
          {!hasVariants && (
            <NumberFieldWidget
              fieldName="details.basePrice"
              presentation="money"
              currency={currency}
              field={withValue(
                stockEntry
                  ? {
                      ...fields.basePrice,
                      description: "opening.priceHint",
                      placeholder: undefined,
                    }
                  : fields.basePrice,
                undefined,
                null,
              )}
            />
          )}
          {interactive ? (
            <ProductVatField
              suggest
              companyId={companyId}
              value={form.watch("details.defaultTaxRate")}
              disabled={disabled}
              error={form.formState.errors.details?.defaultTaxRate?.message}
              onChange={setVat}
            />
          ) : (
            <NumberFieldWidget
              fieldName="details.defaultTaxRate"
              presentation="percent"
              field={withValue(fields.defaultTaxRate, undefined, null)}
            />
          )}
          {hasOpeningStock && (
            <NumberFieldWidget
              fieldName="details.openingQuantity"
              presentation="quantity"
              field={withValue(fields.openingQuantity, undefined, null)}
            />
          )}
        </Div>
        {hasOpeningStock &&
          (stockEntry || (form.watch("details.openingQuantity") ?? 0) > 0) && (
            <EntityPickerFieldWidget
              fieldName="details.openingWarehouseId"
              field={fields.openingWarehouseId}
              listData={request}
              showPrefilled
              selectedLabel={
                availableWarehouses?.find(
                  ({ id }) => id === form.watch("details.openingWarehouseId"),
                )?.name
              }
            />
          )}
        {!stockEntry && categoryPicker}
        <AdminFormMore
          title={t("opening.more")}
          key={String(hasVariants)}
          expanded={!stockEntry && !hasVariants}
        >
          <Div className="col-span-full flex min-w-0 flex-col gap-4">
            {stockEntry && (
              <>
                <EntityPickerFieldWidget
                  fieldName="details.companyId"
                  field={fields.companyId}
                />
                <SelectFieldWidget
                  fieldName="details.type"
                  field={withValue(fields.type, undefined, null)}
                />
              </>
            )}
            {stockEntry && categoryPicker}
            <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-3">
              <TextFieldWidget
                fieldName="details.unit"
                field={withValue(fields.unit, undefined, null)}
              />
              <CurrencySelectFieldWidget
                fieldName="details.currency"
                field={withValue(fields.currency, undefined, null)}
              />
            </Div>
            <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
              <TextFieldWidget
                fieldName="details.sku"
                field={withValue(fields.sku, undefined, null)}
              />
              <TextFieldWidget
                fieldName="details.ean"
                field={withValue(fields.ean, undefined, null)}
              />
              <Div className="flex min-w-0 flex-col justify-end gap-3">
                <BooleanFieldWidget
                  fieldName="details.isSubscription"
                  field={withValue(fields.isSubscription, undefined, null)}
                />
              </Div>
            </Div>
            {isSubscription && (
              <SelectFieldWidget
                fieldName="details.billingInterval"
                field={withValue(
                  { ...fields.billingInterval, hidden: false },
                  undefined,
                  null,
                )}
              />
            )}
            <TextareaFieldWidget
              fieldName="details.productDescription"
              field={withValue(fields.productDescription, undefined, null)}
            />
          </Div>
        </AdminFormMore>
      </Div>
    </AdminForm>
  );
}

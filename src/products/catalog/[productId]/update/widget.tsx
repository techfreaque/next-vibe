"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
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
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useCallback, useEffect, useMemo, useRef } from "react";

import { ProductTypeDB } from "../../../enum";
import { ProductVatField } from "../../product-vat-field";
import productDefinition from "../get/definition";
import { scopedTranslation as detailTranslation } from "../get/i18n";
import type definition from "./definition";

export function CatalogUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const { pop, canGoBack, replace } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const productId = form.watch("productId");
  const locale = useWidgetLocale();
  const { t: detailT } = detailTranslation.scopedT(locale);
  const disabled = useWidgetDisabled();
  const interactive = useWidgetIsInteractive();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { productId },
        queryOptions: { enabled: !!productId },
      },
    }),
    [productId],
  );
  const read = useEndpoint(productDefinition, options, logger, user).read;
  const product =
    read?.data?.result.id === productId ? read?.data?.result : undefined;
  const commerce = read?.data?.commerce;

  // The form opens with the saved values; what a caller already chose stays.
  const { getValues, setValue } = form;
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!product || filledFor.current === product.id) {
      return;
    }
    filledFor.current = product.id;
    const chosen = getValues("fields");
    setValue(
      "fields",
      {
        name: chosen?.name ?? product.name,
        type:
          chosen?.type ?? ProductTypeDB.find((value) => value === product.type),
        productDescription:
          chosen?.productDescription ?? product.description ?? undefined,
        sku: chosen?.sku ?? product.sku ?? undefined,
        ean: chosen?.ean ?? product.ean ?? undefined,
        unit: chosen?.unit ?? product.unit ?? undefined,
        basePrice: chosen?.basePrice ?? product.basePrice,
        currency: chosen?.currency ?? product.currency,
        defaultTaxRate:
          chosen?.defaultTaxRate ?? product.defaultTaxRate ?? undefined,
        categoryId: chosen?.categoryId ?? product.categoryId,
        isActive: chosen?.isActive ?? product.isActive,
      },
      { shouldDirty: false },
    );
  }, [getValues, product, setValue]);
  const setVat = useCallback(
    (rate: number, typed: boolean): void =>
      setValue("fields.defaultTaxRate", rate, { shouldDirty: typed }),
    [setValue],
  );

  const back = canGoBack ? (
    <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
      <ChevronLeft className="size-4" aria-hidden="true" />
      {t("patch.widget.back")}
    </Button>
  ) : undefined;
  const result = data?.result;

  if (result?.id) {
    const openProduct = (): void => {
      if (canGoBack) {
        pop();
        return;
      }
      void import("../get/definition").then((def) =>
        replace(def.default.GET, { urlPathParams: { productId: result.id } }),
      );
    };
    return (
      <AdminForm
        title={result.name}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={openProduct}>
            {detailT("get.title")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("patch.success.title")}
          message={t("patch.success.description")}
        />
      </AdminForm>
    );
  }

  const canEdit = product && commerce?.canEdit;
  const fields = field.children.fields.children;
  const interval =
    product?.billingInterval === "MONTHLY"
      ? detailT("get.widget.billingMonthly")
      : product?.billingInterval === "YEARLY"
        ? detailT("get.widget.billingYearly")
        : undefined;
  const scope =
    commerce?.companyName ??
    t(
      product?.companyId
        ? "patch.widget.companyUnavailable"
        : "patch.widget.personalCatalog",
    );

  return (
    <AdminForm
      title={t("patch.title")}
      description={
        product
          ? [product.name, scope, interval].filter(Boolean).join(" · ")
          : undefined
      }
      backButton={back}
      primaryAction={
        canEdit && (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "patch.widget.save" }}
          />
        )
      }
    >
      {!productId ? (
        <EntityPickerFieldWidget
          fieldName="productId"
          field={{ ...field.children.productId, hidden: false }}
        />
      ) : read?.isLoading ? (
        <LoadingBlock />
      ) : !product ? (
        <Div className="flex flex-col items-start gap-3">
          <Span>{t("patch.widget.couldNotLoad")}</Span>
          <Button
            type="button"
            variant="outline"
            onClick={() => void read?.refetch()}
          >
            {t("patch.widget.retry")}
          </Button>
        </Div>
      ) : !canEdit ? (
        <Span>{t("patch.errors.forbidden.description")}</Span>
      ) : (
        <Div className="flex min-w-0 flex-col gap-4">
          <TextFieldWidget
            fieldName="fields.name"
            field={withValue(
              { ...fields.name, description: undefined },
              undefined,
              null,
            )}
          />
          <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
            <SelectFieldWidget
              fieldName="fields.type"
              field={withValue(fields.type, undefined, null)}
            />
            <EntityPickerFieldWidget
              fieldName="fields.categoryId"
              field={fields.categoryId}
              listData={
                product.companyId
                  ? { filters: { companyId: product.companyId } }
                  : undefined
              }
              selectedLabel={commerce?.categoryName}
            />
          </Div>
          <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-4">
            <NumberFieldWidget
              fieldName="fields.basePrice"
              presentation="money"
              currency={form.watch("fields.currency") ?? product.currency}
              field={withValue(fields.basePrice, undefined, null)}
            />
            <NumberFieldWidget
              fieldName="fields.purchasePrice"
              presentation="money"
              currency={form.watch("fields.currency") ?? product.currency}
              field={withValue(fields.purchasePrice, undefined, null)}
            />
            <TextFieldWidget
              fieldName="fields.unit"
              field={withValue(fields.unit, undefined, null)}
            />
            {interactive ? (
              <ProductVatField
                companyId={product.companyId ?? undefined}
                value={form.watch("fields.defaultTaxRate")}
                disabled={disabled}
                error={form.formState.errors.fields?.defaultTaxRate?.message}
                onChange={setVat}
              />
            ) : (
              <NumberFieldWidget
                fieldName="fields.defaultTaxRate"
                presentation="percent"
                field={withValue(fields.defaultTaxRate, undefined, null)}
              />
            )}
            <CurrencySelectFieldWidget
              fieldName="fields.currency"
              field={withValue(fields.currency, undefined, null)}
            />
          </Div>
          <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
            <TextFieldWidget
              fieldName="fields.sku"
              field={withValue(fields.sku, undefined, null)}
            />
            <TextFieldWidget
              fieldName="fields.ean"
              field={withValue(fields.ean, undefined, null)}
            />
            <Div className="flex min-w-0 flex-col justify-end gap-3">
              <BooleanFieldWidget
                fieldName="fields.isActive"
                field={withValue(fields.isActive, undefined, null)}
              />
            </Div>
          </Div>
          <TextareaFieldWidget
            fieldName="fields.productDescription"
            field={withValue(fields.productDescription, undefined, null)}
          />
        </Div>
      )}
    </AdminForm>
  );
}

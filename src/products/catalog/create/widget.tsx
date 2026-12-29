"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useCallback } from "react";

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
  const { setValue } = form;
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
      navigate(def.default.GET, {});
    })();
  };

  useOpenSaved(data?.result?.id, handleViewProduct);

  const result = data?.result;

  if (result?.id) {
    return (
      <AdminForm
        title={result.name}
        backButton={back}
        secondaryActions={
          <Button type="button" variant="outline" onClick={handleBrowse}>
            {t("post.widget.backToList")}
          </Button>
        }
        primaryAction={
          <Button type="button" onClick={() => handleViewProduct(result.id)}>
            {t("post.widget.viewProduct")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.success.description")}
        />
      </AdminForm>
    );
  }

  const fields = field.children.details.children;
  return (
    <AdminForm
      title={t("post.title")}
      description={t("post.description")}
      backButton={back}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.widget.save" }}
        />
      }
    >
      <Div className="flex min-w-0 flex-col gap-4">
        <EntityPickerFieldWidget
          fieldName="details.companyId"
          field={fields.companyId}
        />
        <TextFieldWidget
          fieldName="details.name"
          field={withValue(
            { ...fields.name, description: undefined },
            undefined,
            null,
          )}
        />
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
          <SelectFieldWidget
            fieldName="details.type"
            field={withValue(fields.type, undefined, null)}
          />
          <EntityPickerFieldWidget
            fieldName="details.categoryId"
            field={fields.categoryId}
            listData={companyId ? { filters: { companyId } } : undefined}
          />
        </Div>
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-4">
          <NumberFieldWidget
            fieldName="details.basePrice"
            presentation="money"
            currency={currency}
            field={withValue(fields.basePrice, undefined, null)}
          />
          <TextFieldWidget
            fieldName="details.unit"
            field={withValue(fields.unit, undefined, null)}
          />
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
    </AdminForm>
  );
}

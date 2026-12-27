"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { z } from "zod";

import { PartnerRoleFilter } from "@/contacts/enum";

import type definition from "./definition";

type Line = NonNullable<
  (typeof definition.POST)["types"]["RequestOutput"]["lines"]
>[number];

const EMPTY_LINE: Line = {
  description: "",
  quantity: 1,
  unitPrice: 0,
  discountPercent: 0,
  taxRate: 0,
};

const productPickSchema = z.object({ id: z.uuid(), name: z.string() });

function lineNet(line: Line): number {
  return (
    Math.round(
      line.quantity *
        (line.unitPrice ?? 0) *
        (100 - (line.discountPercent ?? 0)),
    ) / 100
  );
}

export function SalesOrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const lines = form?.watch("lines") ?? [];
  const currency = form?.watch("currency") ?? "EUR";
  const companyId = form?.watch("companyId");

  const setLines = (next: Line[]): void => {
    form?.setValue("lines", next, { shouldDirty: true });
  };
  const patchLine = (index: number, patch: Partial<Line>): void => {
    setLines(
      lines.map((line, position) =>
        position === index ? { ...line, ...patch } : line,
      ),
    );
  };

  const pickProduct = (index: number): void => {
    if (!companyId) {
      return;
    }
    void import("@/products/catalog/list/definition").then(
      ({ default: catalog }) =>
        navigation.push(catalog.GET, {
          data: { filters: { companyId, isActive: true } },
          renderInModal: true,
          pickerCallback: (value) => {
            const picked = productPickSchema.safeParse(value);
            if (!picked.success) {
              return;
            }
            patchLine(index, {
              productId: picked.data.id,
              description: picked.data.name,
              unitPrice: undefined,
            });
          },
        }),
    );
  };

  const back = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderCreate.widget.back")}
    </Button>
  ) : undefined;

  const created = data?.order;
  if (created) {
    const openOrder = (): void => {
      void import("../[orderId]/get/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { orderId: created.id },
        }),
      );
    };
    return (
      <AdminForm
        title={created.orderNumber}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={openOrder}>
            {t("orderCreate.widget.openOrder")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderCreate.success.title")}
          message={`${t("response.total")}: ${formatMoney(created.total, created.currency, locale)}`}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("orderCreate.title")}
      description={t("orderCreate.description")}
      backButton={back}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderCreate.widget.submit" }}
        />
      }
    >
      <AdminFormSection title={t("orderGet.widget.customer")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={field.children.partnerId}
          listData={
            companyId
              ? { companyId, role: PartnerRoleFilter.CUSTOMER }
              : undefined
          }
        />
        <EntityPickerFieldWidget
          fieldName="deliveryPartnerId"
          field={field.children.deliveryPartnerId}
          listData={companyId ? { companyId } : undefined}
        />
        <TextFieldWidget
          fieldName="customerReference"
          field={withValue(field.children.customerReference, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("orderGet.widget.orderDetails")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="warehouseId"
          field={field.children.warehouseId}
          listData={companyId ? { companyId } : undefined}
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(field.children.currency, undefined, null)}
        />
        <DateFieldWidget
          fieldName="commitmentDate"
          utcCalendarDay
          field={withValue(field.children.commitmentDate, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="paymentTermsDays"
          field={withValue(field.children.paymentTermsDays, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("fields.lines.label")}>
        {lines.map((line, index) => (
          <Div
            // Lines have no id until saved; position is the identity here.
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            className="grid grid-cols-2 gap-2 rounded-sm border p-3 @2xl:grid-cols-[minmax(0,3fr)_repeat(4,minmax(0,1fr))_auto]"
          >
            <Div className="col-span-2 space-y-2 @2xl:col-span-1">
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={line.productId ? "secondary" : "outline"}
                  disabled={!companyId}
                  onClick={() => pickProduct(index)}
                >
                  {t("fields.productId.label")}
                </Button>
                {line.productId && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      patchLine(index, {
                        productId: undefined,
                        unitPrice: line.unitPrice ?? 0,
                      })
                    }
                  >
                    {t("fields.productId.placeholder")}
                  </Button>
                )}
              </Div>
              <Input
                aria-label={t("fields.description.label")}
                placeholder={t("fields.description.placeholder")}
                value={line.description}
                onChangeText={(description) =>
                  patchLine(index, { description })
                }
              />
            </Div>
            <NumberInput
              aria-label={t("fields.quantity.label")}
              min={0}
              step={0.0001}
              locale={locale}
              value={line.quantity}
              onChange={(quantity) => patchLine(index, { quantity })}
            />
            <NumberInput
              aria-label={t("fields.unitPrice.label")}
              min={0}
              step={0.01}
              locale={locale}
              value={line.unitPrice}
              onChange={(unitPrice) => patchLine(index, { unitPrice })}
              onClear={() =>
                patchLine(index, { unitPrice: line.productId ? undefined : 0 })
              }
            />
            <NumberInput
              aria-label={t("fields.discountPercent.label")}
              min={0}
              max={100}
              step={0.01}
              locale={locale}
              value={line.discountPercent ?? 0}
              onChange={(discountPercent) =>
                patchLine(index, { discountPercent })
              }
            />
            <NumberInput
              aria-label={t("fields.taxRate.label")}
              min={0}
              max={1}
              step={0.01}
              locale={locale}
              value={line.taxRate ?? 0}
              onChange={(taxRate) => patchLine(index, { taxRate })}
            />
            <Div className="col-span-2 flex items-center justify-between gap-2 @2xl:col-span-1 @2xl:flex-col @2xl:items-end">
              <Span className="text-sm tabular-nums">
                {line.unitPrice === undefined
                  ? t("fields.unitPrice.description")
                  : formatMoney(lineNet(line), currency, locale)}
              </Span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => setLines(lines.toSpliced(index, 1))}
              >
                {t("orderCreate.widget.removeLine")}
              </Button>
            </Div>
          </Div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => setLines([...lines, EMPTY_LINE])}
        >
          {t("orderCreate.widget.addLine")}
        </Button>
      </AdminFormSection>
      <TextareaFieldWidget
        fieldName="notes"
        field={withValue(field.children.notes, undefined, null)}
      />
    </AdminForm>
  );
}

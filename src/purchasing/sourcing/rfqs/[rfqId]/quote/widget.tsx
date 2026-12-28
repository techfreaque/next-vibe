"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId, useMemo } from "react";

import { RfqVendorStatus } from "../../../enum";
import detailDefinition from "../definition";
import type definition from "./definition";

export function RfqQuoteWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const id = useId();
  const c = field.children;
  const rfqId = form?.watch("rfqId");
  const vendorId = form?.watch("vendorId");
  const declined = form?.watch("declined") === true;
  const watched = form?.watch("prices");
  const prices = Array.isArray(watched) ? watched : [];

  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { rfqId: rfqId ?? "" },
        queryOptions: { enabled: interactive && !!rfqId },
      },
    }),
    [interactive, rfqId],
  );
  const detail = useEndpoint(detailDefinition, options, logger, user).read
    ?.data;
  const lines = detail?.lines ?? [];

  // Each line is rounded to the cent like on save; toFixed drops the float
  // remainder (12.5 x 9.95 is 124.375, not 124.37499).
  const typedTotal = lines.reduce((sum, line) => {
    const price =
      prices.find((entry) => entry.rfqLineId === line.id)?.unitPrice || 0;
    const cents = Number((Number(line.quantity) * price * 100).toFixed(4));
    return sum + Math.round(cents) / 100;
  }, 0);

  const setPrice = (rfqLineId: string, unitPrice: number | undefined): void => {
    const next = lines.map((line) => ({
      rfqLineId: line.id,
      unitPrice:
        line.id === rfqLineId
          ? unitPrice
          : prices.find((price) => price.rfqLineId === line.id)?.unitPrice,
    }));
    form?.setValue("prices", next, { shouldDirty: true });
  };

  return (
    <AdminForm
      title={
        detail
          ? `${t("rfqs.quote.title")}: ${detail.rfq.rfqNumber}`
          : t("rfqs.quote.title")
      }
      description={t("rfqs.quote.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "rfqs.quote.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant={
              data.statusOut === RfqVendorStatus.QUOTED ? "success" : "info"
            }
            title={`${data.vendorName}: ${t(data.statusOut)}`}
            message={
              data.quoteTotal && detail
                ? `${formatMoney(data.quoteTotal, detail.rfq.currency, intlLocale)} · ${t("fields.quotedLines")}: ${data.quotedLines} / ${data.totalLines}`
                : undefined
            }
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("rfqs.quote.titleShort")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="vendorId"
          showPrefilled
          selectedLabel={
            detail?.vendors.find((vendor) => vendor.vendorId === vendorId)
              ?.vendorName
          }
          field={c.vendorId}
          listData={{ companyId: detail?.rfq.companyId }}
        />
        <BooleanFieldWidget fieldName="declined" field={c.declined} />
        {declined ? null : (
          <>
            <TextFieldWidget fieldName="validUntil" field={c.validUntil} />
            <NumberFieldWidget
              fieldName="leadTimeDays"
              field={c.leadTimeDays}
            />
          </>
        )}
      </AdminFormSection>
      {declined || lines.length === 0 ? null : (
        <AdminFormSection title={t("fields.prices")}>
          {lines.map((line) => {
            const inputId = `${id}-${line.id}`;
            return (
              <Div
                key={line.id}
                className="flex min-w-0 flex-wrap items-center justify-between gap-2"
              >
                <Div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Label htmlFor={inputId}>{line.description}</Label>
                  <Span className="text-xs text-muted-foreground">
                    {`${Number(line.quantity)}${line.unit ? ` ${line.unit}` : ""}`}
                  </Span>
                </Div>
                <DecimalInput
                  id={inputId}
                  presentation="money"
                  currency={detail?.rfq.currency}
                  suffix={detail?.rfq.currency}
                  locale={locale}
                  value={
                    prices.find((price) => price.rfqLineId === line.id)
                      ?.unitPrice
                  }
                  onChange={(value): void => setPrice(line.id, value)}
                  onClear={(): void => setPrice(line.id, undefined)}
                  disabled={disabled}
                  className="w-40 max-w-full"
                />
              </Div>
            );
          })}
          <Span className="text-right text-sm font-medium">
            {`${t("fields.quoteTotal")}: ${formatMoney(typedTotal, detail?.rfq.currency ?? "EUR", locale)}`}
          </Span>
        </AdminFormSection>
      )}
      <TextareaFieldWidget fieldName="notes" field={c.notes} />
    </AdminForm>
  );
}

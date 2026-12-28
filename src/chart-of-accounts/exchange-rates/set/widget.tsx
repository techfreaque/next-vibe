"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetLocale,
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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function ExchangeRateSetWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const base = form?.watch("baseCurrency");
  const quote = form?.watch("quoteCurrency");
  const rate = form?.watch("rate");

  return (
    <AdminForm
      title={t("set.title")}
      description={t("set.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "set.action" }}
        />
      }
    >
      {data?.saved && (
        <ResultBanner variant="success" title={t("set.success")} />
      )}
      <AdminFormSection title={t("fields.rate")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <CurrencySelectFieldWidget
          fieldName="baseCurrency"
          field={field.children.baseCurrency}
        />
        <CurrencySelectFieldWidget
          fieldName="quoteCurrency"
          field={field.children.quoteCurrency}
        />
        <NumberFieldWidget fieldName="rate" field={field.children.rate} />
        <DateFieldWidget fieldName="rateDate" field={field.children.rateDate} />
      </AdminFormSection>
      {base && quote && typeof rate === "number" && rate > 0 && (
        <Span className="text-lg font-semibold tabular-nums">
          {t("set.reads", {
            base,
            quote,
            rate: new Intl.NumberFormat(toIntlLocale(locale), {
              maximumFractionDigits: 6,
            }).format(rate),
          })}
        </Span>
      )}
    </AdminForm>
  );
}

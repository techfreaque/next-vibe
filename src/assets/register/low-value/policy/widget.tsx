"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { decimalMoney } from "../../widget-parts";
import type definition from "./definition";

export function LowValuePolicyWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  return (
    <AdminForm
      title={t("lowValue.policy.title")}
      description={t("lowValue.policy.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lowValue.policy.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("lowValue.policy.success")}: ${decimalMoney(data.savedThreshold, data.savedCurrency, intlLocale)}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("lowValue.policy.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="threshold" field={c.threshold} />
        <CurrencySelectFieldWidget fieldName="currency" field={c.currency} />
      </AdminFormSection>
    </AdminForm>
  );
}

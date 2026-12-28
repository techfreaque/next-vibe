"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function PaymentPlanScheduleWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const c = field.children;
  const row = data?.row;

  return (
    <AdminForm
      title={t("schedule.title")}
      description={t("schedule.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "schedule.submit" }}
        />
      }
      saved={row !== undefined}
      result={
        row ? (
          <ResultBanner
            variant="success"
            title={`${t("schedule.success")}: ${row.supplierName} ${row.billNumber ?? ""}`}
            message={`${row.plannedDate} · ${formatMoney(row.plannedAmount, row.currency, intlLocale)} · ${t(row.status)}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("schedule.titleShort")} columns={2}>
        <TextFieldWidget fieldName="plannedDate" field={c.plannedDate} />
        <NumberFieldWidget fieldName="amount" field={c.amount} />
        <BooleanFieldWidget fieldName="onHold" field={c.onHold} />
        <TextFieldWidget fieldName="holdReason" field={c.holdReason} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
        <BooleanFieldWidget fieldName="reset" field={c.reset} />
      </AdminFormSection>
    </AdminForm>
  );
}

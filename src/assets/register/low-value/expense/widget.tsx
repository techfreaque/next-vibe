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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import { decimalMoney } from "../../widget-parts";
import type definition from "./definition";

export function LowValueExpenseWidget({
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
      title={t("lowValue.expense.title")}
      description={t("lowValue.expense.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lowValue.expense.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={
              data.idempotentReplay
                ? t("lowValue.expense.replay")
                : t("lowValue.expense.success")
            }
            message={`${data.journalEntryNumber} · ${decimalMoney(data.amount, data.currency, intlLocale)}`}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("lowValue.expense.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget fieldName="assetId" field={c.assetId} />
        <TextFieldWidget fieldName="eventDate" field={c.eventDate} />
        <AccountFieldWidget
          fieldName="expenseAccountId"
          field={c.expenseAccountId}
          prefer={["EXPENSE"]}
        />
        <AccountFieldWidget
          fieldName="clearingAccountId"
          field={c.clearingAccountId}
        />
        <TextareaFieldWidget fieldName="notes" field={c.notes} />
      </AdminFormSection>
    </AdminForm>
  );
}

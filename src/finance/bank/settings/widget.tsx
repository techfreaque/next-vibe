"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import type definition from "./definition";

export function BankSettingsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      width="wide"
      title={t("adjustment.settings")}
      description={t("adjustment.settingsHint")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "adjustment.save" }}
        />
      }
      saved={data?.saved}
      result={
        data?.saved ? (
          <ResultBanner
            title={t("adjustment.settingsSaved")}
            variant="success"
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("fields.account")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <AccountFieldWidget fieldName="accountId" field={c.accountId} />
        <CurrencySelectFieldWidget
          fieldName="bookedCurrency"
          field={c.bookedCurrency}
        />
        <NumberFieldWidget
          fieldName="maxDateDistanceDays"
          field={c.maxDateDistanceDays}
        />
        <AccountFieldWidget fieldName="feeAccountId" field={c.feeAccountId} />
      </AdminFormSection>
      <AdminFormSection title={t("adjustment.otherCurrency")} columns={2}>
        <CurrencySelectFieldWidget
          fieldName="foreignCurrency"
          field={c.foreignCurrency}
        />
        <TextFieldWidget
          fieldName="maxFxDifference"
          field={c.maxFxDifference}
        />
        <NumberFieldWidget fieldName="maxFxBps" field={c.maxFxBps} />
        <AccountFieldWidget fieldName="gainAccountId" field={c.gainAccountId} />
        <AccountFieldWidget fieldName="lossAccountId" field={c.lossAccountId} />
      </AdminFormSection>
    </AdminForm>
  );
}

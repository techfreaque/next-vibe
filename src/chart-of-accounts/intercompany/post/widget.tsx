"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  useWidgetForm,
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

export function IntercompanyPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const partnerCompanyId =
    useWidgetForm<typeof definition.POST>()?.watch("partnerCompanyId");
  return (
    <AdminForm
      width="wide"
      title={t("post.title")}
      description={t("post.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <DetailGrid columns={2}>
            <DetailField
              label={t("post.companyEntry")}
              value={data.companyEntryNumber}
            />
            <DetailField
              label={t("post.partnerEntry")}
              value={data.partnerEntryNumber}
            />
          </DetailGrid>
        ) : undefined
      }
    >
      <AdminFormSection title={t("post.sectionCompanies")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="partnerCompanyId"
          field={c.partnerCompanyId}
        />
      </AdminFormSection>
      <AdminFormSection title={t("post.sectionAmount")} columns={2}>
        <TextFieldWidget fieldName="date" field={c.date} />
        <NumberFieldWidget fieldName="amount" field={c.amount} />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={c.currency}
        />
        <TextFieldWidget fieldName="description" field={c.description} />
      </AdminFormSection>
      <AdminFormSection title={t("post.sectionAccounts")} columns={2}>
        <AccountFieldWidget
          fieldName="offsetAccountId"
          field={c.offsetAccountId}
        />
        {partnerCompanyId && (
          <AccountFieldWidget
            fieldName="partnerOffsetAccountId"
            field={c.partnerOffsetAccountId}
            companyId={partnerCompanyId}
          />
        )}
      </AdminFormSection>
    </AdminForm>
  );
}

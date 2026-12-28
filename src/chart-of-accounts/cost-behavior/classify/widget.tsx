"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import type definition from "./definition";

export function CostClassifyWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  const withAuto = (label: string, automatic: boolean): string =>
    automatic ? `${label} (${t("report.automatic")})` : label;

  return (
    <AdminForm
      title={t("classify.title")}
      description={t("classify.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "classify.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="success" title={t("classify.success")} />
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.account")}
                value={`${data.code} ${data.name}`}
              />
              <DetailField
                label={t("fields.role")}
                value={withAuto(t(data.role), data.roleSuggested)}
              />
              <DetailField
                label={t("fields.costClass")}
                value={
                  data.effectiveCostClass
                    ? withAuto(
                        t(data.effectiveCostClass),
                        data.costClassSuggested,
                      )
                    : "-"
                }
              />
            </DetailGrid>
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("classify.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <AccountFieldWidget
          fieldName="accountId"
          field={c.accountId}
          prefer={["EXPENSE"]}
        />
        <SelectFieldWidget fieldName="costBehavior" field={c.costBehavior} />
        <SelectFieldWidget fieldName="costClass" field={c.costClass} />
      </AdminFormSection>
      <ResultBanner variant="info" title={t("classify.revenueRule")} />
    </AdminForm>
  );
}

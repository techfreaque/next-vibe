"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { ChoiceField } from "./choice-field";
import definitions from "./definition";

/** One form for a cost centre or an assignment rule, new or existing. */
export function DimensionsSaveWidget({
  field: { children },
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const activeCompanyId = useWorkspaceCompany()?.active?.id;
  const companyId =
    form?.watch("companyId") ?? toolCompanyId ?? activeCompanyId;
  const action = form?.watch("action") ?? "CREATE_DIMENSION";
  const dimensionId = form?.watch("dimensionId");
  const ruleId = form?.watch("ruleId");
  const data = useApiQuery({
    endpoint: definitions.GET,
    requestData: { companyId },
    options: { enabled: interactive && Boolean(companyId) },
    logger,
    user,
  }).data;

  const isRule =
    action === "CREATE_RULE" ||
    action === "UPDATE_RULE" ||
    action === "DELETE_RULE";
  const needsRule = action === "UPDATE_RULE" || action === "DELETE_RULE";
  const needsDimension =
    action === "UPDATE_DIMENSION" || action === "DEACTIVATE_DIMENSION";
  const dimensions = data?.dimensions ?? [];
  const options = { shouldDirty: true };

  const chooseDimension = (id: string): void => {
    const chosen = dimensions.find((item) => item.id === id);
    if (!form || !chosen) {
      return;
    }
    form.setValue("dimensionId", chosen.id, options);
    if (action === "UPDATE_DIMENSION") {
      form.setValue("dimensionType", chosen.dimensionType, options);
      form.setValue("code", chosen.code, options);
      form.setValue("name", chosen.name, options);
      form.setValue("description", chosen.description, options);
      form.setValue("isActive", chosen.isActive, options);
    }
  };
  const chooseRule = (id: string): void => {
    const chosen = data?.rules.find((item) => item.id === id);
    if (!form || !chosen) {
      return;
    }
    form.setValue("ruleId", chosen.id, options);
    if (action === "UPDATE_RULE") {
      form.setValue("dimensionId", chosen.dimensionId, options);
      form.setValue("accountId", chosen.accountId, options);
      form.setValue("keywordPattern", chosen.keywordPattern, options);
      form.setValue("priority", chosen.priority, options);
      form.setValue("isActive", chosen.isActive, options);
    }
  };

  const showDimensionFields =
    action === "CREATE_DIMENSION" ||
    (action === "UPDATE_DIMENSION" && Boolean(dimensionId));
  const showRuleFields =
    action === "CREATE_RULE" || (action === "UPDATE_RULE" && Boolean(ruleId));

  return (
    <AdminForm
      title={t(`manageActions.${action}`)}
      description={
        isRule ? t("manage.ruleDescription") : t("manage.saveDescription")
      }
      primaryAction={
        data?.canWrite === false ? undefined : (
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "manage.saveTitleShort" }}
          />
        )
      }
      result={
        data?.canWrite === false ? (
          <ResultBanner variant="warning" title={t("widget.readOnlyHint")} />
        ) : result ? (
          <ResultBanner variant="success" title={t("manage.saveSuccess")} />
        ) : undefined
      }
    >
      <AdminFormSection
        title={isRule ? t("fields.ruleId") : t("fields.dimensionId")}
        columns={2}
      >
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
        {needsRule && (
          <ChoiceField
            id="cost-centre-rule"
            label={t("fields.ruleId")}
            value={ruleId}
            choices={(data?.rules ?? []).map((item) => ({
              id: item.id,
              label: [item.dimensionName, item.accountName, item.keywordPattern]
                .filter(Boolean)
                .join(", "),
            }))}
            onChoose={chooseRule}
          />
        )}
        {(needsDimension || showRuleFields) && (
          <ChoiceField
            id="cost-centre"
            label={t("fields.dimensionId")}
            value={dimensionId}
            choices={dimensions
              .filter(
                (item) =>
                  item.isActive ||
                  item.id === dimensionId ||
                  action === "UPDATE_DIMENSION",
              )
              .map((item) => ({
                id: item.id,
                label: `${item.code} ${item.name}`,
              }))}
            onChoose={chooseDimension}
          />
        )}
        {showDimensionFields && (
          <>
            <TextFieldWidget fieldName="name" field={children.name} />
            <TextFieldWidget fieldName="code" field={children.code} />
            <SelectFieldWidget
              fieldName="dimensionType"
              field={children.dimensionType}
            />
            <TextFieldWidget
              fieldName="description"
              field={children.description}
            />
          </>
        )}
        {showRuleFields && (
          <>
            <AccountFieldWidget
              fieldName="accountId"
              field={children.accountId}
              prefer={["EXPENSE"]}
              companyId={companyId}
            />
            <TextFieldWidget
              fieldName="keywordPattern"
              field={children.keywordPattern}
            />
            <NumberFieldWidget fieldName="priority" field={children.priority} />
          </>
        )}
        {((action === "UPDATE_DIMENSION" && dimensionId) ||
          (action === "UPDATE_RULE" && ruleId)) && (
          <BooleanFieldWidget fieldName="isActive" field={children.isActive} />
        )}
      </AdminFormSection>
      <AdminFormMore title={t("fields.action")}>
        <SelectFieldWidget fieldName="action" field={children.action} />
      </AdminFormMore>
    </AdminForm>
  );
}

"use client";

import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { CrmFormPage } from "../../shared/form-page";
import { OpportunityFormFields } from "../shared/form-fields";
import type definition from "./definition";

export function CrmOpportunityCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form?.watch("companyId");
  const listData = useMemo(
    () => (companyId ? { companyId } : undefined),
    [companyId],
  );
  const opportunityId = data?.opportunity.id;
  const openOpportunity = (): void => {
    if (!opportunityId) {
      return;
    }
    void import("../[opportunityId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };

  useOpenSaved(opportunityId, openOpportunity);

  return (
    <CrmFormPage
      title={data?.opportunity.title ?? t("opportunityCreate.title")}
      description={t("opportunityCreate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.create" }}
        />
      }
      done={data?.opportunity !== undefined}
      doneTitle={t("opportunityCreate.success.title")}
      doneMessage={t("opportunityCreate.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <TextFieldWidget fieldName="title" field={field.children.title} />
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={field.children.companyId}
      />
      <OpportunityFormFields
        fields={field.children}
        companyId={companyId}
        stageField={
          <EntityPickerFieldWidget
            fieldName="stageId"
            field={field.children.stageId}
            listData={listData}
          />
        }
      />
    </CrmFormPage>
  );
}

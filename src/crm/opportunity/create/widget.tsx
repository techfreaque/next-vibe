"use client";

import { H3 } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { CrmFields, CrmFormPage } from "../../shared/form-page";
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
      navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };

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
      <H3 className="text-sm font-semibold">
        {t("opportunityCreate.widget.sectionDeal")}
      </H3>
      <CrmFields>
        <TextFieldWidget fieldName="title" field={field.children.title} />
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <EntityPickerFieldWidget
          fieldName="stageId"
          field={field.children.stageId}
          listData={listData}
        />
        <NumberFieldWidget
          fieldName="expectedRevenue"
          field={field.children.expectedRevenue}
        />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={field.children.currency}
        />
        <NumberFieldWidget
          fieldName="probability"
          field={field.children.probability}
        />
        <DateFieldWidget
          fieldName="expectedCloseDate"
          field={field.children.expectedCloseDate}
        />
        <TextFieldWidget fieldName="source" field={field.children.source} />
      </CrmFields>
      <H3 className="text-sm font-semibold">
        {t("opportunityCreate.widget.sectionCustomer")}
      </H3>
      <CrmFields>
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={field.children.partnerId}
          listData={listData}
        />
        <TextFieldWidget
          fieldName="companyName"
          field={field.children.companyName}
        />
        <TextFieldWidget
          fieldName="contactName"
          field={field.children.contactName}
        />
        <EmailFieldWidget fieldName="email" field={field.children.email} />
        <TextFieldWidget fieldName="phone" field={field.children.phone} />
      </CrmFields>
      <TagsFieldWidget fieldName="tags" field={field.children.tags} />
      <TextareaFieldWidget
        fieldName="description"
        field={field.children.description}
      />
    </CrmFormPage>
  );
}

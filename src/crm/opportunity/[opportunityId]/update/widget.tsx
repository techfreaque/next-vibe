"use client";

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
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CrmFields, CrmFormPage } from "../../../shared/form-page";
import type definition from "./definition";

export function CrmOpportunityUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const opportunityId =
    useWidgetForm<typeof definition.PATCH>()?.watch("opportunityId") ?? "";
  const openOpportunity = (): void => {
    void import("../get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { opportunityId } }),
    );
  };
  return (
    <CrmFormPage
      title={data?.opportunity.title ?? t("opportunityUpdate.title")}
      description={t("opportunityUpdate.description")}
      labels={{ back: t("widget.back"), cancel: t("widget.cancel") }}
      submit={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      done={data?.opportunity !== undefined}
      doneTitle={t("opportunityUpdate.success.title")}
      doneMessage={t("opportunityUpdate.success.description")}
      doneAction={{
        label: t("widget.openOpportunity"),
        onClick: openOpportunity,
      }}
    >
      <TextFieldWidget fieldName="title" field={field.children.title} />
      <CrmFields>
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
        <UuidFieldWidget
          fieldName="ownerUserId"
          field={field.children.ownerUserId}
        />
        <TextFieldWidget fieldName="source" field={field.children.source} />
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={field.children.partnerId}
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

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsBackButton } from "../../shared/widget-parts";
import type definition from "./definition";

export function ProjectCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  const openProject = (): void => {
    const id = data?.project.id;
    if (!id) {
      return;
    }
    void import("../[projectId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { projectId: id } }),
    );
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.project.name}
        description={data.project.code ?? undefined}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openProject}>
            {t("widget.openProject")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("projectCreate.success.title")}
          message={t("projectCreate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("projectCreate.title")}
      description={t("projectCreate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionProject")} columns={2}>
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={withValue(c.partnerId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="managerEmployeeId"
          field={withValue(c.managerEmployeeId, undefined, null)}
        />
        <TextFieldWidget
          fieldName="code"
          field={withValue(c.code, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="createDimension"
          field={withValue(c.createDimension, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionBilling")} columns={2}>
        <SelectFieldWidget fieldName="billingMode" field={c.billingMode} />
        <CurrencySelectFieldWidget
          fieldName="currency"
          field={withValue(c.currency, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="hourlyRate"
          field={withValue(c.hourlyRate, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="fixedPrice"
          field={withValue(c.fixedPrice, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="budgetHours"
          field={withValue(c.budgetHours, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionPlanning")} columns={2}>
        <DateFieldWidget
          fieldName="startDate"
          field={withValue(c.startDate, undefined, null)}
        />
        <DateFieldWidget
          fieldName="endDate"
          field={withValue(c.endDate, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextareaFieldWidget
            fieldName="description"
            field={withValue(c.description, undefined, null)}
          />
        </Div>
      </AdminFormSection>
    </AdminForm>
  );
}

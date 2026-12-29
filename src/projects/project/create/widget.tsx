"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { ProjectBillingMode } from "../../enum";
import { ProjectsBackButton } from "../../shared/widget-parts";
import { ProjectFormFields } from "../shared/project-form-fields";
import type definition from "./definition";

export function ProjectCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const c = field.children;
  const errors = form.formState.errors;
  const showMore = Object.keys(errors).some(
    (fieldName) =>
      fieldName !== "name" &&
      fieldName !== "endDate" &&
      (fieldName !== "companyId" || Boolean(companyId)),
  );

  // A new project starts as internal work until the user chooses to bill a customer.
  useEffect(() => {
    if (form.getValues("billingMode") === undefined) {
      form.setValue("billingMode", ProjectBillingMode.NON_BILLABLE, {
        shouldDirty: false,
      });
    }
  }, [form]);

  const openProject = (): void => {
    const id = data?.project.id;
    if (!id) {
      return;
    }
    void import("../[projectId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { projectId: id } }),
    );
  };

  const openTasks = (): void => {
    if (!data) {
      return;
    }
    void import("../../task/list/definition").then(({ default: endpoint }) =>
      navigation.replace(endpoint.GET, {
        data: { companyId: data.project.companyId, projectId: data.project.id },
      }),
    );
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.project.name}
        overrideTitle
        description={data.project.code ?? undefined}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openTasks}>
            {t("widget.openTasks")}
          </Button>
        }
        secondaryActions={
          <Button type="button" variant="outline" onClick={openProject}>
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
      <TextFieldWidget
        fieldName="name"
        field={withValue(c.name, undefined, null)}
      />
      <DateFieldWidget
        fieldName="endDate"
        field={withValue(c.endDate, undefined, null)}
      />
      {!companyId && (
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      )}
      <AdminFormMore title={t("widget.sectionMore")} expanded={showMore}>
        <TextFieldWidget
          fieldName="code"
          field={withValue(c.code, undefined, null)}
        />
        {companyId && (
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        )}
        <Div className="grid min-w-0 gap-4 @lg:col-span-2">
          <ProjectFormFields
            fields={c}
            companyId={companyId}
            showEndDate={false}
          />
        </Div>
        <BooleanFieldWidget
          fieldName="createDimension"
          field={withValue(c.createDimension, undefined, null)}
        />
      </AdminFormMore>
    </AdminForm>
  );
}

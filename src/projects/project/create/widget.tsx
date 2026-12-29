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
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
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

  // Show the billing an untouched project is saved with.
  useEffect(() => {
    if (form.getValues("billingMode") === undefined) {
      form.setValue("billingMode", ProjectBillingMode.TIME_AND_MATERIALS, {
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

  useOpenSaved(data?.project.id, openProject);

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
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
        <TextFieldWidget
          fieldName="code"
          field={withValue(c.code, undefined, null)}
        />
      </Div>
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <ProjectFormFields fields={c} companyId={companyId} />
      <BooleanFieldWidget
        fieldName="createDimension"
        field={withValue(c.createDimension, undefined, null)}
      />
    </AdminForm>
  );
}

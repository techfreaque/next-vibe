"use client";

import { Button } from "next-vibe/ui/components/button";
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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { EmploymentType } from "../../enum";
import { HrBackButton } from "../../shared/widget-parts";
import { EmployeeFormFields } from "../shared/employee-form-fields";
import type definition from "./definition";

export function EmployeeCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  // Show what an untouched form is saved with.
  const employmentType = form.watch("employmentType");
  useEffect(() => {
    if (employmentType === undefined) {
      form.setValue("employmentType", EmploymentType.FULL_TIME);
    }
  }, [employmentType, form]);

  const openEmployee = (): void => {
    const id = data?.employee.id;
    if (!id) {
      return;
    }
    void import("../[employeeId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, {
        urlPathParams: { employeeId: id },
      }),
    );
  };

  useOpenSaved(data?.employee.id, openEmployee);

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.employee.name}
        description={data.employee.jobTitle ?? undefined}
        backButton={<HrBackButton />}
        primaryAction={
          <Button type="button" onClick={openEmployee}>
            {t("widget.openEmployee")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("employeeCreate.success.title")}
          message={t("employeeCreate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("employeeCreate.title")}
      description={t("employeeCreate.description")}
      backButton={<HrBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
    >
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <EmployeeFormFields
        fields={c}
        companyId={form.watch("companyId")}
        nameField={
          <TextFieldWidget
            fieldName="name"
            field={withValue(c.name, undefined, null)}
          />
        }
      />
    </AdminForm>
  );
}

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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";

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
  const companyId = form.watch("companyId");
  const company = useWorkspaceCompany()?.companies.find(
    (row) => row.id === companyId,
  );
  const companyPicker = (
    <EntityPickerFieldWidget
      fieldName="companyId"
      field={c.companyId}
      selectedLabel={company?.name}
      showPrefilled
    />
  );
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
      navigation.push(def.default.GET, {
        urlPathParams: { employeeId: id },
      }),
    );
  };

  if (data !== undefined) {
    const recordTimeOff = (): void => {
      void import("../../time-off/request/create/definition").then(
        ({ default: request }) =>
          navigation.push(request.POST, {
            data: { employeeId: data.employee.id },
          }),
      );
    };
    return (
      <AdminForm
        title={data.employee.name}
        backButton={<HrBackButton />}
        primaryAction={
          <Button type="button" onClick={recordTimeOff}>
            {t("widget.requestTimeOff")}
          </Button>
        }
        secondaryActions={
          <Button type="button" variant="outline" onClick={openEmployee}>
            {t("widget.openEmployee")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("employeeCreate.success.title")}
          message={t("workflow.employeeReady", { name: data.employee.name })}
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
          field={{ text: "workflow.saveEmployee" }}
        />
      }
    >
      {!companyId ? companyPicker : null}
      <EmployeeFormFields
        fields={c}
        companyId={companyId}
        additionalDetails={companyId ? companyPicker : undefined}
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

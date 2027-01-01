"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useFillFromSaved } from "next-vibe/unified-ui/hooks/use-fill-from-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { HrBackButton, pickerDay } from "../../../shared/widget-parts";
import { EmployeeFormFields } from "../../shared/employee-form-fields";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function EmployeeUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const employeeId = form.watch("employeeId") ?? "";
  const c = field.children;

  // Open the form with the saved values.
  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { employeeId },
        queryOptions: { enabled: employeeId !== "" },
      },
    }),
    [employeeId],
  );
  const saved = useEndpoint(getDefinition, getOptions, logger, user).read?.data;
  useFillFromSaved(form, saved, (fill, record) => {
    fill("name", record.name);
    fill("employeeNumber", record.employeeNumber ?? undefined);
    fill("jobTitle", record.jobTitle ?? undefined);
    fill("departmentId", record.departmentId);
    fill("managerId", record.managerId);
    fill("employmentType", record.employmentType);
    fill("weeklyHours", record.weeklyHours ?? undefined);
    fill("startDate", pickerDay(record.startDate));
    fill("endDate", pickerDay(record.endDate));
    fill("workEmail", record.workEmail ?? undefined);
    fill("workPhone", record.workPhone ?? undefined);
    fill("country", record.country ?? undefined);
    fill("workWeek", record.workWeek ?? undefined);
    fill("extraWorkDays", record.extraWorkDays);
    fill("daysOff", record.daysOff);
    fill("loginEmail", record.loginEmail ?? undefined);
    if (record.canSeePrivate) {
      fill("iban", record.iban ?? undefined);
      fill("hourlyCost", record.hourlyCost ?? undefined);
      fill("notes", record.notes ?? undefined);
    }
  });

  const openEmployee = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (employeeId) {
      navigation.push(getDefinition.GET, { urlPathParams: { employeeId } });
    }
  };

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
          title={t("employeeUpdate.success.title")}
          message={t("employeeUpdate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={saved ? saved.name : t("employeeUpdate.title")}
      description={t("employeeUpdate.description")}
      backButton={<HrBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
    >
      <EmployeeFormFields
        fields={c}
        companyId={saved?.companyId}
        saved={saved}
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

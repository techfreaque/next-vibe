"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { HrBackButton } from "../../shared/widget-parts";
import { EmployeeWorkCalendarFields } from "../work-calendar-fields";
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
  const locale = useWidgetLocale();
  const workWeek = form?.watch("workWeek");
  const extraWorkDays = form?.watch("extraWorkDays");
  const daysOff = form?.watch("daysOff");

  const openEmployee = (): void => {
    const id = data?.employee.id;
    if (!id) {
      return;
    }
    void import("../[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { employeeId: id } }),
    );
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
      <AdminFormSection title={t("widget.sectionIdentity")} columns={2}>
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget
          fieldName="jobTitle"
          field={withValue(c.jobTitle, undefined, null)}
        />
        <TextFieldWidget
          fieldName="employeeNumber"
          field={withValue(c.employeeNumber, undefined, null)}
        />
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionWork")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="departmentId"
          field={withValue(c.departmentId, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="managerId"
          field={withValue(c.managerId, undefined, null)}
        />
        <SelectFieldWidget
          fieldName="employmentType"
          field={c.employmentType}
        />
        <NumberFieldWidget
          fieldName="weeklyHours"
          field={withValue(c.weeklyHours, undefined, null)}
        />
        <DateFieldWidget
          fieldName="startDate"
          field={withValue(c.startDate, undefined, null)}
        />
        <DateFieldWidget
          fieldName="endDate"
          field={withValue(c.endDate, undefined, null)}
        />
        <EmailFieldWidget
          fieldName="workEmail"
          field={withValue(c.workEmail, undefined, null)}
        />
        <TextFieldWidget
          fieldName="workPhone"
          field={withValue(c.workPhone, undefined, null)}
        />
        <CountrySelectFieldWidget
          fieldName="country"
          field={withValue(c.country, undefined, null)}
        />
        <EmailFieldWidget
          fieldName="loginEmail"
          field={withValue(c.loginEmail, undefined, null)}
        />
      </AdminFormSection>
      <EmployeeWorkCalendarFields
        workWeek={workWeek}
        extraWorkDays={extraWorkDays}
        daysOff={daysOff}
        onWorkWeekChange={(value) =>
          form?.setValue("workWeek", value, { shouldDirty: true })
        }
        onExtraWorkDaysChange={(value) =>
          form?.setValue("extraWorkDays", value, { shouldDirty: true })
        }
        onDaysOffChange={(value) =>
          form?.setValue("daysOff", value, { shouldDirty: true })
        }
        locale={locale}
      />
      <AdminFormSection title={t("widget.sectionPrivate")} columns={2}>
        <TextFieldWidget
          fieldName="iban"
          field={withValue(c.iban, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="hourlyCost"
          field={withValue(c.hourlyCost, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextareaFieldWidget
            fieldName="notes"
            field={withValue(c.notes, undefined, null)}
          />
        </Div>
      </AdminFormSection>
    </AdminForm>
  );
}

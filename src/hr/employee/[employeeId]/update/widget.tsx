"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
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
import { type JSX, useEffect, useMemo, useRef } from "react";

import { HrBackButton, pickerDay } from "../../../shared/widget-parts";
import { EmployeeWorkCalendarFields } from "../../work-calendar-fields";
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
  const employeeId = form?.watch("employeeId") ?? "";
  const c = field.children;
  const locale = useWidgetLocale();
  const workWeek = form?.watch("workWeek");
  const extraWorkDays = form?.watch("extraWorkDays");
  const daysOff = form?.watch("daysOff");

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
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || !form || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("name", saved.name, opts);
    form.setValue("employeeNumber", saved.employeeNumber ?? undefined, opts);
    form.setValue("jobTitle", saved.jobTitle ?? undefined, opts);
    form.setValue("departmentId", saved.departmentId, opts);
    form.setValue("managerId", saved.managerId, opts);
    form.setValue("employmentType", saved.employmentType, opts);
    form.setValue("weeklyHours", saved.weeklyHours ?? undefined, opts);
    form.setValue("startDate", pickerDay(saved.startDate), opts);
    form.setValue("endDate", pickerDay(saved.endDate), opts);
    form.setValue("workEmail", saved.workEmail ?? undefined, opts);
    form.setValue("workPhone", saved.workPhone ?? undefined, opts);
    form.setValue("country", saved.country ?? undefined, opts);
    form.setValue("workWeek", saved.workWeek ?? undefined, opts);
    form.setValue("extraWorkDays", saved.extraWorkDays, opts);
    form.setValue("daysOff", saved.daysOff, opts);
    form.setValue("loginEmail", saved.loginEmail ?? undefined, opts);
    if (saved.canSeePrivate) {
      form.setValue("iban", saved.iban ?? undefined, opts);
      form.setValue("hourlyCost", saved.hourlyCost ?? undefined, opts);
      form.setValue("notes", saved.notes ?? undefined, opts);
    }
  }, [saved, form]);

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
      <AdminFormSection title={t("widget.sectionIdentity")} columns={2}>
        <TextFieldWidget
          fieldName="name"
          field={withValue(c.name, undefined, null)}
        />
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
      {saved?.canSeePrivate ? (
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
      ) : null}
    </AdminForm>
  );
}

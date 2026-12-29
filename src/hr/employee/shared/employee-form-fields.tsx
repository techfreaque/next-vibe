"use client";

import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import type { JSX, ReactNode } from "react";

import { EmploymentType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { EmployeeGetResponseOutput } from "../[employeeId]/get/definition";
import type createDefinition from "../create/definition";
import type { employeeDirectoryFields, employeePrivateFields } from "./fields";
import { EmployeeWorkCalendarFields } from "./work-calendar-fields";

type EmployeeFormChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  keyof typeof employeeDirectoryFields | keyof typeof employeePrivateFields
>;

/** Who works here, as what and since when: the same for new and edit. */
export function EmployeeFormFields({
  fields,
  nameField,
  companyId,
  saved,
  additionalDetails,
}: {
  fields: EmployeeFormChildren;
  nameField: ReactNode;
  companyId: string | undefined;
  saved?: EmployeeGetResponseOutput;
  additionalDetails?: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof createDefinition.POST>();
  const [departmentId, managerId, workWeek, extraWorkDays, daysOff] =
    form.watch([
      "departmentId",
      "managerId",
      "workWeek",
      "extraWorkDays",
      "daysOff",
    ]);
  const { errors } = form.formState;
  const [jobTitle, workEmail, loginEmail, employmentType] = form.watch([
    "jobTitle",
    "workEmail",
    "loginEmail",
    "employmentType",
  ]);
  const listData = companyId ? { companyId } : undefined;

  return (
    <>
      {nameField}
      <Div className="grid min-w-0 grid-cols-2 gap-3">
        <DateFieldWidget fieldName="startDate" field={fields.startDate} />
        <NumberFieldWidget
          fieldName="weeklyHours"
          presentation="quantity"
          field={fields.weeklyHours}
        />
      </Div>
      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={Boolean(
          jobTitle ||
          departmentId ||
          workEmail ||
          loginEmail ||
          (employmentType && employmentType !== EmploymentType.FULL_TIME) ||
          saved?.managerId ||
          errors.jobTitle ||
          errors.departmentId ||
          errors.employmentType ||
          errors.workEmail ||
          errors.loginEmail ||
          saved?.endDate ||
          saved?.workPhone ||
          saved?.country ||
          saved?.employeeNumber ||
          errors.managerId ||
          errors.endDate ||
          errors.workPhone ||
          errors.country ||
          errors.employeeNumber,
        )}
      >
        {additionalDetails}
        <TextFieldWidget fieldName="jobTitle" field={fields.jobTitle} />
        <EntityPickerFieldWidget
          fieldName="departmentId"
          field={fields.departmentId}
          selectedLabel={(departmentId && saved?.departmentName) || undefined}
          listData={listData}
        />
        <SelectFieldWidget
          fieldName="employmentType"
          field={fields.employmentType}
        />
        <EmailFieldWidget fieldName="workEmail" field={fields.workEmail} />
        <EmailFieldWidget fieldName="loginEmail" field={fields.loginEmail} />
        <EntityPickerFieldWidget
          fieldName="managerId"
          field={fields.managerId}
          selectedLabel={(managerId && saved?.managerName) || undefined}
          listData={listData}
        />
        <TextFieldWidget
          fieldName="employeeNumber"
          field={fields.employeeNumber}
        />
        <TextFieldWidget fieldName="workPhone" field={fields.workPhone} />
        <CountrySelectFieldWidget
          fieldName="country"
          field={withValue(fields.country, undefined, null)}
        />
        <DateFieldWidget fieldName="endDate" field={fields.endDate} />
      </AdminFormMore>
      <AdminFormMore
        title={t("widget.sectionWorkCalendar")}
        expanded={Boolean(
          saved &&
          ((saved.workWeek?.length ?? 5) !== 5 ||
            saved.extraWorkDays.length ||
            saved.daysOff.length),
        )}
      >
        <EmployeeWorkCalendarFields
          workWeek={workWeek}
          extraWorkDays={extraWorkDays}
          daysOff={daysOff}
          onWorkWeekChange={(value) =>
            form.setValue("workWeek", value, { shouldDirty: true })
          }
          onExtraWorkDaysChange={(value) =>
            form.setValue("extraWorkDays", value, { shouldDirty: true })
          }
          onDaysOffChange={(value) =>
            form.setValue("daysOff", value, { shouldDirty: true })
          }
          locale={locale}
        />
      </AdminFormMore>
      {(!saved || saved.canSeePrivate) && (
        <AdminFormMore
          title={t("widget.sectionPay")}
          expanded={Boolean(
            saved?.iban ||
            saved?.hourlyCost ||
            saved?.notes ||
            errors.iban ||
            errors.hourlyCost ||
            errors.notes,
          )}
        >
          <TextFieldWidget fieldName="iban" field={fields.iban} />
          <NumberFieldWidget
            fieldName="hourlyCost"
            presentation="money"
            field={fields.hourlyCost}
          />
          <Div className="@lg:col-span-2">
            <TextareaFieldWidget fieldName="notes" field={fields.notes} />
          </Div>
        </AdminFormMore>
      )}
    </>
  );
}

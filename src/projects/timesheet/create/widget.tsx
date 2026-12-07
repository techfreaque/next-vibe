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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ProjectsBackButton, useHoursLabel } from "../../shared/widget-parts";
import type definition from "./definition";

export function TimesheetCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const hours = useHoursLabel();
  const c = field.children;

  if (data !== undefined) {
    const openTimesheets = (): void => {
      void import("../list/definition").then((def) =>
        navigation.push(def.default.GET, {
          data: { projectId: data.entry.projectId },
        }),
      );
    };
    return (
      <AdminForm
        title={t("timesheetCreate.success.title")}
        description={t("widget.loggedOn", {
          hours: hours(data.entry.hours),
          date: data.entry.entryDate,
        })}
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={openTimesheets}>
            {t("widget.openTimesheets")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("timesheetCreate.success.title")}
          message={t("timesheetCreate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("timesheetCreate.title")}
      description={t("timesheetCreate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.logTime" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionTime")} columns={2}>
        <EntityPickerFieldWidget fieldName="projectId" field={c.projectId} />
        <EntityPickerFieldWidget
          fieldName="taskId"
          field={withValue(c.taskId, undefined, null)}
        />
        <DateFieldWidget
          fieldName="entryDate"
          field={withValue(c.entryDate, undefined, null)}
        />
        <NumberFieldWidget fieldName="hours" field={c.hours} />
        <Div className="@lg:col-span-2">
          <TextFieldWidget fieldName="description" field={c.description} />
        </Div>
      </AdminFormSection>
      <AdminFormSection title={t("widget.sectionBilling")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="billable"
          field={withValue(c.billable, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="hourlyRate"
          field={withValue(c.hourlyRate, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}

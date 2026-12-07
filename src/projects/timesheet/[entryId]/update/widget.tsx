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

import { ProjectsBackButton } from "../../../shared/widget-parts";
import type definition from "./definition";

/** Correction form; the timesheet list passes the current values in. */
export function TimesheetUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const c = field.children;

  if (data !== undefined) {
    return (
      <AdminForm
        title={t("timesheetUpdate.success.title")}
        backButton={<ProjectsBackButton />}
        primaryAction={
          navigation.canGoBack ? (
            <Button type="button" onClick={() => navigation.pop()}>
              {t("widget.back")}
            </Button>
          ) : undefined
        }
      >
        <ResultBanner
          variant="success"
          title={t("timesheetUpdate.success.title")}
          message={t("timesheetUpdate.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("timesheetUpdate.title")}
      description={t("timesheetUpdate.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionTime")} columns={2}>
        <DateFieldWidget
          fieldName="entryDate"
          field={withValue(c.entryDate, undefined, null)}
        />
        <NumberFieldWidget
          fieldName="hours"
          field={withValue(c.hours, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="taskId"
          field={withValue(c.taskId, undefined, null)}
        />
        <BooleanFieldWidget
          fieldName="billable"
          field={withValue(c.billable, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="description"
            field={withValue(c.description, undefined, null)}
          />
        </Div>
        <NumberFieldWidget
          fieldName="hourlyRate"
          field={withValue(c.hourlyRate, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}

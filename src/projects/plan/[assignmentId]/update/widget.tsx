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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/time-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { formatWeekday } from "@/hr/shared/format";

import { ProjectsBackButton } from "../../../shared/widget-parts";
import { PlanJobs } from "../../shared/jobs";
import type definition from "./definition";

/** The weekly plan passes the job's current values in. */
export function PlanUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const c = field.children;
  const projectId = form.watch("projectId");

  const remove = (): void => {
    const assignmentId = form.getValues("assignmentId");
    void import("../delete/definition").then(({ default: endpoint }) =>
      navigation.replace(endpoint.DELETE, {
        urlPathParams: { assignmentId },
      }),
    );
  };
  const back = navigation.canGoBack ? (
    <Button type="button" onClick={() => navigation.pop()}>
      {t("widget.back")}
    </Button>
  ) : undefined;

  if (data !== undefined) {
    return (
      <AdminForm
        title={t("plan.update.success.title")}
        overrideTitle
        backButton={<ProjectsBackButton />}
        primaryAction={back}
      >
        <ResultBanner
          variant="success"
          title={t("plan.update.success.title")}
          message={t("plan.update.success.description")}
        />
        <PlanJobs
          jobs={[data.assignment]}
          label={(job) =>
            `${job.employeeName} · ${formatWeekday(job.date, locale)}`
          }
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("plan.update.title")}
      description={t("plan.update.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
      secondaryActions={
        <Button type="button" variant="outline" onClick={remove}>
          {t("plan.delete.title")}
        </Button>
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="date"
          field={withValue(c.date, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
          showPrefilled
        />
        <TimeFieldWidget
          fieldName="startTime"
          field={withValue(c.startTime, undefined, null)}
        />
        <TimeFieldWidget
          fieldName="endTime"
          field={withValue(c.endTime, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="projectId"
          field={withValue(c.projectId, undefined, null)}
          onValueChange={() => {
            form.setValue("taskId", null, { shouldDirty: true });
          }}
          showPrefilled
        />
        {projectId ? (
          <EntityPickerFieldWidget
            fieldName="taskId"
            field={withValue(c.taskId, undefined, null)}
            listData={{ projectId }}
            showPrefilled
          />
        ) : null}
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="note"
            field={withValue(c.note, undefined, null)}
          />
        </Div>
      </Div>
    </AdminForm>
  );
}

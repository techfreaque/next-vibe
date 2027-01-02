"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";

import { scopedTranslation as hrTranslation } from "@/hr/i18n";

import { ProjectBillingMode, TaskInbox } from "../../enum";
import projectDefinition from "../../project/[projectId]/get/definition";
import { ProjectsBackButton, useHoursLabel } from "../../shared/widget-parts";
import taskDefinition from "../../task/[taskId]/get/definition";
import { WorkingTimeNotes, WorkTimeFields } from "../shared/work-time-fields";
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
  const locale = useWidgetLocale();
  const { t: tHr } = hrTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [projectId, taskId] = form.watch(["projectId", "taskId"]);
  const c = field.children;
  const automaticDescription = useRef<string | undefined>(undefined);
  const [minutes, setMinutes] = useState(!form.getValues("hours"));

  const projectOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { projectId: projectId ?? "" },
        queryOptions: { enabled: Boolean(projectId) },
      },
    }),
    [projectId],
  );
  const project = useEndpoint(projectDefinition, projectOptions, logger, user)
    .read?.data;
  const billingMode = project?.billingMode;
  const taskOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { taskId: taskId ?? "" },
        queryOptions: { enabled: Boolean(taskId) },
      },
    }),
    [taskId],
  );
  const task = useEndpoint(taskDefinition, taskOptions, logger, user).read
    ?.data;

  useEffect(() => {
    const currentDescription = form.getValues("description");
    if (
      form.getFieldState("description").isDirty ||
      (currentDescription &&
        currentDescription !== automaticDescription.current)
    ) {
      return;
    }
    const nextDescription = task && task.id === taskId ? task.title : undefined;
    if (nextDescription !== automaticDescription.current) {
      automaticDescription.current = nextDescription;
      form.setValue("description", nextDescription ?? "", {
        shouldDirty: false,
      });
    }
  }, [form, task, taskId]);

  // Show what an untouched entry is saved with: today, and billable unless
  // the project is not billed at all.
  useEffect(() => {
    if (form.getValues("entryDate") === undefined) {
      const now = new Date();
      form.setValue(
        "entryDate",
        new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        { shouldDirty: false },
      );
    }
  }, [form]);
  useEffect(() => {
    if (billingMode && !form.getFieldState("billable").isDirty) {
      form.setValue(
        "billable",
        billingMode !== ProjectBillingMode.NON_BILLABLE,
        { shouldDirty: false },
      );
    }
  }, [billingMode, form]);

  if (data !== undefined) {
    const openTimesheets = (): void => {
      void import("../list/definition").then((def) =>
        navigation.push(def.default.GET, {
          data: { projectId: data.entry.projectId },
        }),
      );
    };
    const returnToTask = (): void => {
      if (!taskId) {
        openTimesheets();
        return;
      }
      void import("../../task/[taskId]/get/definition").then(
        ({ default: endpoint }) =>
          navigation.replace(endpoint.GET, { urlPathParams: { taskId } }),
      );
    };
    const openOverdue = (): void => {
      void import("../../task/list/definition").then(({ default: tasks }) =>
        navigation.replace(tasks.GET, {
          data: {
            companyId: project?.companyId,
            projectId: data.entry.projectId,
            inbox: TaskInbox.OVERDUE,
          },
        }),
      );
    };
    const openLeave = (): void => {
      void import("@/hr/time-off/request/create/definition").then(
        ({ default: leave }) =>
          navigation.push(leave.POST, {
            data: { employeeId: data.entry.employeeId },
          }),
      );
    };
    return (
      <AdminForm
        title={t("timesheetCreate.success.title")}
        overrideTitle
        backButton={<ProjectsBackButton />}
        primaryAction={
          <Button type="button" onClick={returnToTask}>
            {t(taskId ? "widget.openTask" : "widget.openTimesheets")}
          </Button>
        }
        secondaryActions={
          <>
            <Button type="button" variant="outline" onClick={openOverdue}>
              {t("widget.overdueWork")}
            </Button>
            {taskId && (
              <Button type="button" variant="outline" onClick={openTimesheets}>
                {t("widget.openTimesheets")}
              </Button>
            )}
          </>
        }
      >
        <ResultBanner
          variant="success"
          title={t("widget.loggedOn", {
            hours: minutes
              ? t("widget.minutes", {
                  minutes: String(Math.round(data.entry.hours * 60)),
                })
              : hours(data.entry.hours),
            date: formatDocDate(data.entry.entryDate, locale),
          })}
          message={t("widget.timeSaved")}
        />
        <WorkingTimeNotes
          title={t("response.workingTimeNotes")}
          notes={data.entry.workingTimeNotes}
        />
        <SectionGroup
          title={t("widget.sectionMore")}
          collapsible
          defaultOpen={false}
        >
          <Button type="button" variant="ghost" onClick={openLeave}>
            {tHr("widget.newRequest")}
          </Button>
        </SectionGroup>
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
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="entryDate"
          field={withValue(c.entryDate, undefined, null)}
        />
        <WorkTimeFields
          fields={c}
          hoursLabel={hours}
          hoursInput={
            <Div className="flex flex-col gap-1">
              <NumberFieldWidget
                key={String(minutes)}
                fieldName="hours"
                presentation={minutes ? "minutes" : "quantity"}
                field={
                  minutes
                    ? {
                        ...c.hours,
                        label: "widget.minutesLabel",
                        description: "widget.minutesHelp",
                      }
                    : c.hours
                }
              />
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto self-start px-0"
                onClick={() => setMinutes(!minutes)}
              >
                {t(minutes ? "widget.useHours" : "widget.useMinutes")}
              </Button>
            </Div>
          }
        />
        <Div className="@lg:col-span-2">
          <TextFieldWidget fieldName="description" field={c.description} />
        </Div>
        <EntityPickerFieldWidget
          fieldName="projectId"
          field={c.projectId}
          onValueChange={() => {
            form.setValue("taskId", null, { shouldDirty: true });
            form.setValue("employeeId", undefined, { shouldDirty: true });
          }}
        />
        {projectId && (
          <EntityPickerFieldWidget
            fieldName="taskId"
            field={withValue(c.taskId, undefined, null)}
            listData={{ projectId }}
          />
        )}
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
          listData={
            project?.companyId ? { companyId: project.companyId } : undefined
          }
        />
      </Div>
      <AdminFormMore
        title={t("widget.sectionBilling")}
        expanded={Boolean(
          form.formState.errors.billable || form.formState.errors.hourlyRate,
        )}
      >
        <NumberFieldWidget
          fieldName="hourlyRate"
          presentation="money"
          currency={project?.currency}
          field={withValue(c.hourlyRate, undefined, null)}
        />
        {/* The project decides the default, so it shows once one is picked. */}
        {billingMode && (
          <BooleanFieldWidget
            fieldName="billable"
            field={withValue(c.billable, undefined, null)}
          />
        )}
      </AdminFormMore>
    </AdminForm>
  );
}

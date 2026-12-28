"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import { scopedTranslation as hrTranslation } from "@/hr/i18n";

import { ProjectBillingMode } from "../../enum";
import projectDefinition from "../../project/[projectId]/get/definition";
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
  const locale = useWidgetLocale();
  const { t: tHr } = hrTranslation.scopedT(locale);
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const projectId = form.watch("projectId");
  const c = field.children;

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
        description={t("widget.loggedOn", {
          hours: hours(data.entry.hours),
          date: formatDocDate(data.entry.entryDate, locale),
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
        >
          <Button type="button" variant="outline" onClick={openLeave}>
            {tHr("widget.newRequest")}
          </Button>
        </ResultBanner>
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
        <NumberFieldWidget
          fieldName="hours"
          presentation="quantity"
          field={c.hours}
        />
        <DateFieldWidget
          fieldName="entryDate"
          field={withValue(c.entryDate, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextFieldWidget fieldName="description" field={c.description} />
        </Div>
        <EntityPickerFieldWidget
          fieldName="employeeId"
          field={withValue(c.employeeId, undefined, null)}
          listData={
            project?.companyId ? { companyId: project.companyId } : undefined
          }
        />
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
      </Div>
    </AdminForm>
  );
}

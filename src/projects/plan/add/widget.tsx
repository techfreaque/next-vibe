"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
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
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/time-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { formatWeekday } from "@/hr/shared/format";

import projectDefinition from "../../project/[projectId]/get/definition";
import { useCompanyEmployees } from "../../shared/employees";
import { ProjectsBackButton } from "../../shared/widget-parts";
import { PlanJobs, PlanSkipped } from "../shared/jobs";
import type definition from "./definition";

export function PlanAddWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const c = field.children;
  const projectId = form.watch("projectId");
  const planCompanyId = form.watch("companyId");
  const chosen = form.watch("employeeIds") ?? [];

  const projectOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { projectId: projectId ?? "" },
        queryOptions: { enabled: Boolean(projectId) },
      },
    }),
    [projectId],
  );
  const companyId = useEndpoint(projectDefinition, projectOptions, logger, user)
    .read?.data?.companyId;
  const employees = useCompanyEmployees(companyId);

  const toggle = (id: string): void => {
    form.setValue(
      "employeeIds",
      chosen.includes(id)
        ? chosen.filter((entry) => entry !== id)
        : [...chosen, id],
      { shouldDirty: true, shouldValidate: form.formState.isSubmitted },
    );
  };

  if (data !== undefined) {
    return (
      <AdminForm
        title={t("plan.add.success.title")}
        overrideTitle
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
          title={t(
            data.added.length > 0
              ? "plan.add.success.title"
              : "plan.widget.nothingPlanned",
          )}
          message={
            data.alreadyPlanned > 0
              ? t("plan.widget.alreadyPlanned", {
                  count: String(data.alreadyPlanned),
                })
              : data.added.length > 0
                ? t("plan.add.success.description")
                : ""
          }
        />
        <PlanJobs
          jobs={data.added}
          label={(job) =>
            `${job.employeeName} · ${formatWeekday(job.date, locale)}`
          }
        />
        <PlanSkipped skipped={data.skipped} />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("plan.add.title")}
      description={t("plan.add.description")}
      backButton={<ProjectsBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "plan.add.submit" }}
        />
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <DateFieldWidget
          fieldName="date"
          field={withValue(c.date, undefined, null)}
        />
        <DateFieldWidget
          fieldName="toDate"
          field={withValue(c.toDate, undefined, null)}
        />
        <TimeFieldWidget fieldName="startTime" field={c.startTime} />
        <TimeFieldWidget fieldName="endTime" field={c.endTime} />
        <P className="text-sm text-muted-foreground @lg:col-span-2">
          {t("plan.widget.timesHint")}
        </P>
        <EntityPickerFieldWidget
          fieldName="projectId"
          field={c.projectId}
          listData={planCompanyId ? { companyId: planCompanyId } : undefined}
          onValueChange={() => {
            form.setValue("taskId", null, { shouldDirty: true });
          }}
        />
        {projectId ? (
          <EntityPickerFieldWidget
            fieldName="taskId"
            field={withValue(c.taskId, undefined, null)}
            listData={{ projectId }}
          />
        ) : null}
        <Div className="flex flex-col gap-2 @lg:col-span-2">
          <Span className="text-sm font-medium">
            {t("plan.fields.people.label")}
          </Span>
          {employees ? (
            <Div className="flex flex-wrap gap-2">
              {employees.map(({ id, name }) => (
                <Button
                  key={id}
                  type="button"
                  variant="outline"
                  aria-pressed={chosen.includes(id)}
                  className={cn(
                    chosen.includes(id) && "border-primary bg-primary/10",
                  )}
                  onClick={() => toggle(id)}
                >
                  {name}
                </Button>
              ))}
            </Div>
          ) : (
            <P className="text-sm text-muted-foreground">
              {t("plan.widget.projectFirst")}
            </P>
          )}
          {form.formState.errors.employeeIds ? (
            <P className="text-sm text-destructive">
              {t("plan.fields.people.description")}
            </P>
          ) : null}
        </Div>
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

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { TeamDayState } from "@/hr/enum";
import { scopedTranslation as hrTranslation } from "@/hr/i18n";
import { formatDayRange, formatWeekday } from "@/hr/shared/format";
import { weekdayFormat, WeekNav, WeekStrip } from "@/hr/shared/week";
import { addDays, weekOf } from "@/hr/shared/work-calendar";

import { ProjectsScope } from "../../enum";
import { ProjectsBackButton } from "../../shared/widget-parts";
import type { PlanAssignment } from "../shared/fields";
import type definition from "./definition";
import type { WeekPlanResponseOutput } from "./definition";

type Person = WeekPlanResponseOutput["people"][number];

/** One planned job, with what speaks against it. */
function Job({
  job,
  onOpen,
}: {
  job: PlanAssignment;
  onOpen: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const clash = job.clashes.map((entry) => t(entry)).join(", ");
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onOpen}
      className={cn(
        "h-auto w-full min-w-0 flex-col items-start gap-0 whitespace-normal px-2 py-1 text-start text-xs font-normal",
        clash && "border-destructive",
      )}
    >
      <Span className="font-medium tabular-nums">
        {`${job.startTime}–${job.endTime}`}
      </Span>
      <Span className="break-words">{job.projectName}</Span>
      {job.taskTitle ? (
        <Span className="break-words text-muted-foreground">
          {job.taskTitle}
        </Span>
      ) : null}
      {job.note ? (
        <Span className="break-words text-muted-foreground">{job.note}</Span>
      ) : null}
      {clash ? <Span className="text-destructive">{clash}</Span> : null}
    </Button>
  );
}

export function WeekPlanWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: tHr } = hrTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const toolCompanyId = useToolCompanyId();
  const chosen = formatAccountingDateInput(form.watch("day"));
  const scope = form.watch("scope") ?? ProjectsScope.ALL;
  const selected = chosen ?? data?.dayApplied;
  const week = data ? weekOf(data.dayApplied) : [];
  const ready = selected !== undefined && week.includes(selected);
  const people = data?.people ?? [];
  const jobs = data?.assignments ?? [];
  const canPlan = interactive && data?.canWrite === true;

  useEffect(() => {
    if (toolCompanyId && form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId);
    }
  }, [form, toolCompanyId]);

  const choose = (day: string | undefined): void => {
    form.setValue("day", day ? new Date(day) : undefined, {
      shouldDirty: true,
    });
  };
  const plan = (day: string, employeeId?: string): void => {
    void import("../add/definition").then(({ default: add }) =>
      navigation.push(add.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? undefined,
          date: new Date(day),
          employeeIds: employeeId ? [employeeId] : [],
        },
      }),
    );
  };
  const copy = (): void => {
    void import("../copy-week/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? undefined,
          fromWeek: week[0] ? new Date(week[0]) : undefined,
          toWeek: week[0] ? new Date(addDays(week[0], 7)) : undefined,
        },
      }),
    );
  };
  const open = (job: PlanAssignment): void => {
    if (!canPlan) {
      void import("../../project/[projectId]/get/definition").then(
        ({ default: project }) =>
          navigation.push(project.GET, {
            urlPathParams: { projectId: job.projectId },
          }),
      );
      return;
    }
    void import("../[assignmentId]/update/definition").then(
      ({ default: update }) =>
        navigation.push(update.PATCH, {
          urlPathParams: { assignmentId: job.id },
          data: {
            date: new Date(job.date),
            employeeId: job.employeeId,
            startTime: job.startTime,
            endTime: job.endTime,
            projectId: job.projectId,
            taskId: job.taskId,
            note: job.note,
          },
        }),
    );
  };

  /** What one person does on one day. */
  const dayContent = (person: Person, date: string): JSX.Element => {
    const state = person.days.find((entry) => entry.date === date)?.state;
    return (
      <Div className="flex min-w-24 flex-col gap-1">
        {state && state !== TeamDayState.THERE ? (
          <Span className="text-xs text-muted-foreground">{tHr(state)}</Span>
        ) : null}
        {jobs
          .filter(
            (job) => job.employeeId === person.employeeId && job.date === date,
          )
          .map((job) => (
            <Job key={job.id} job={job} onOpen={() => open(job)} />
          ))}
        {canPlan ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 self-start px-2 text-muted-foreground"
            aria-label={t("plan.widget.planFor", {
              name: person.employeeName,
              day: formatWeekday(date, locale),
            })}
            onClick={() => plan(date, person.employeeId)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        ) : null}
      </Div>
    );
  };

  // "My week" on a phone is all seven days; a team is one day at a time.
  const own = scope === ProjectsScope.MINE ? people[0] : undefined;
  const countOn = (date: string): number =>
    jobs.filter((job) => job.date === date).length;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("plan.week.title")}
        subtitle={t("plan.week.description")}
        backButton={<ProjectsBackButton />}
        actions={
          canPlan ? (
            <>
              <Button type="button" variant="outline" onClick={copy}>
                {t("plan.copy.title")}
              </Button>
              <Button
                type="button"
                onClick={() => selected && plan(selected)}
                disabled={!selected}
              >
                {t("plan.add.title")}
              </Button>
            </>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {interactive ? (
        <Div className="grid gap-3 @lg:grid-cols-2">
          <WeekNav selected={selected} onChoose={choose} />
          <EntityPickerFieldWidget
            fieldName="projectId"
            field={field.children.projectId}
            listData={
              data?.selectedCompanyId
                ? { companyId: data.selectedCompanyId }
                : undefined
            }
          />
          <Div className="flex gap-2">
            {[ProjectsScope.ALL, ProjectsScope.MINE].map((value) => (
              <Button
                key={value}
                type="button"
                variant="outline"
                aria-pressed={scope === value}
                className={cn(
                  scope === value && "border-primary bg-primary/10",
                )}
                onClick={() =>
                  form.setValue("scope", value, { shouldDirty: true })
                }
              >
                {t(
                  value === ProjectsScope.MINE
                    ? "plan.widget.myWeek"
                    : "plan.widget.team",
                )}
              </Button>
            ))}
          </Div>
        </Div>
      ) : null}
      {data && selected && ready ? (
        <>
          <P className="text-sm font-medium">
            {[
              formatDayRange(week[0] ?? "", week[6] ?? "", locale),
              t("plan.widget.jobs", { count: String(jobs.length) }),
              ...(data.clashCount > 0
                ? [
                    t("plan.widget.clashes", {
                      count: String(data.clashCount),
                    }),
                  ]
                : []),
            ].join(" · ")}
          </P>
          {people.length > 0 ? (
            <>
              <WeekStrip
                week={week}
                selected={selected}
                onSelect={choose}
                count={(date) => String(countOn(date) || "–")}
                describe={(date) =>
                  `${formatWeekday(date, locale)}: ${t("plan.widget.jobs", {
                    count: String(countOn(date)),
                  })}`
                }
              />
              <RecordTable
                label={t("plan.week.title")}
                columns={[
                  { id: "name", label: t("fields.employeeId.label") },
                  ...week.map((date) => ({
                    id: date,
                    label: `${weekdayFormat(locale).format(new Date(date))} ${Number(date.slice(8))}`,
                  })),
                ]}
                rows={people.map((person) => ({
                  id: person.employeeId,
                  cells: {
                    name: person.employeeName,
                    ...Object.fromEntries(
                      week.map((date) => [
                        date,
                        <Div key={date}>{dayContent(person, date)}</Div>,
                      ]),
                    ),
                  },
                }))}
                compact={
                  <Div className="flex flex-col gap-4">
                    {own
                      ? week.map((date) => (
                          <SectionGroup
                            key={date}
                            title={formatWeekday(date, locale)}
                          >
                            {dayContent(own, date)}
                          </SectionGroup>
                        ))
                      : people.map((person) => (
                          <SectionGroup
                            key={person.employeeId}
                            title={person.employeeName}
                          >
                            {dayContent(person, selected)}
                          </SectionGroup>
                        ))}
                  </Div>
                }
              />
            </>
          ) : (
            <P className="text-sm text-muted-foreground">
              {t(
                scope === ProjectsScope.MINE
                  ? "plan.widget.noEmployeeRecord"
                  : "plan.widget.noEmployees",
              )}
            </P>
          )}
        </>
      ) : (
        <LoadingBlock message={t("plan.widget.loading")} />
      )}
    </WidgetShell>
  );
}

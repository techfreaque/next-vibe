"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { ControlPanelNewButton } from "next-vibe/unified-ui/templates/control-panel";
import { type JSX, type ReactNode, useState } from "react";

import {
  ProjectInvoiceMode,
  TimesheetBillingState,
  TimesheetPeriod,
  TimesheetPeriodDB,
} from "../../enum";
import {
  ProjectsFilterChips,
  ProjectsListShell,
} from "../../shared/list-shell";
import {
  formatBillingPeriod,
  pickerDay,
  useHoursLabel,
} from "../../shared/widget-parts";
import { WorkingTimeNotes } from "../shared/work-time-fields";
import type definition from "./definition";
import type { TimesheetListResponseOutput } from "./definition";

type Entry = TimesheetListResponseOutput["entries"][number];

const DAY_MS = 86_400_000;
const WEEK_PERIODS: readonly string[] = [
  TimesheetPeriod.THIS_WEEK,
  TimesheetPeriod.LAST_WEEK,
];

export function TimesheetCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const interactive = useWidgetIsInteractive();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const projectId = form?.watch("projectId");
  const period = form?.watch("period");
  const ready = data?.billingProjectId && projectId === data.billingProjectId;
  const from = data?.periodStart;
  const to = data?.periodEnd;
  const openDraft = (): void => {
    if (!projectId || !from || !to) {
      return;
    }
    void import("../../project/[projectId]/invoice/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { projectId },
          data: {
            mode: ProjectInvoiceMode.HOURS,
            fromDate: new Date(from),
            upToDate: new Date(to),
          },
        }),
    );
  };

  return (
    <CollectionSlots
      wrapPresetTabs
      renderCell={(columnId, value, row) =>
        columnId === "billingState" &&
        value === TimesheetBillingState.INVOICED &&
        row.inDraft === true
          ? t("widget.inInvoiceDraft")
          : undefined
      }
      header={
        <>
          <WorkingTimeNotes
            title={t("response.workingTimeNotes")}
            notes={data?.workingTimeNotes}
          />
          {interactive &&
          ready &&
          from &&
          to &&
          period !== TimesheetPeriod.ALL ? (
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <Span className="text-sm text-muted-foreground">
                {formatBillingPeriod(from, to, locale)}
              </Span>
              <Button type="button" onClick={openDraft}>
                {t("widget.preparePeriodDraft")}
              </Button>
            </Div>
          ) : null}
        </>
      }
      buttons={
        interactive && data?.canWrite ? (
          <ControlPanelNewButton
            locale={locale}
            label={t("widget.logTime")}
            onClick={() => {
              void import("../create/definition").then(
                ({ default: endpoint }) =>
                  navigation.push(endpoint.POST, {
                    data: projectId ? { projectId } : undefined,
                  }),
              );
            }}
          />
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

/** Hours per employee and project for the 7 days from `start`. */
function WeekGrid({
  start,
  entries,
}: {
  start: string;
  entries: readonly Entry[];
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const hours = useHoursLabel();
  const first = new Date(`${start}T00:00:00.000Z`).getTime();
  const days = [0, 1, 2, 3, 4, 5, 6].map((index) =>
    new Date(first + index * DAY_MS).toISOString().slice(0, 10),
  );
  const rows = new Map<
    string,
    { label: string; byDay: Map<string, number>; total: number }
  >();
  for (const entry of entries) {
    const key = `${entry.employeeId}|${entry.projectId}`;
    const row = rows.get(key) ?? {
      label: `${entry.employeeName} · ${entry.projectName}`,
      byDay: new Map<string, number>(),
      total: 0,
    };
    row.byDay.set(
      entry.entryDate,
      (row.byDay.get(entry.entryDate) ?? 0) + entry.hours,
    );
    row.total += entry.hours;
    rows.set(key, row);
  }
  const dayLabel = (day: string): string =>
    new Intl.DateTimeFormat(stableIntlLocale(locale), {
      weekday: "short",
      day: "2-digit",
      timeZone: "UTC",
    }).format(new Date(`${day}T00:00:00.000Z`));

  return (
    <RecordTable
      label={t("widget.weekGrid")}
      columns={[
        { id: "who", label: t("widget.employeeAndProject") },
        ...days.map((day) => ({
          id: day,
          label: dayLabel(day),
          numeric: true,
        })),
        { id: "total", label: t("response.totalHours"), numeric: true },
      ]}
      rows={[...rows.entries()].map(([key, row]) => ({
        id: key,
        cells: {
          who: row.label,
          ...Object.fromEntries(
            days.map((day) => {
              const value = row.byDay.get(day);
              return [day, value ? hours(value) : ""];
            }),
          ),
          total: hours(row.total),
        },
      }))}
      compact={
        <Div className="divide-y rounded-sm border">
          {[...rows.entries()].map(([key, row]) => (
            <Div
              key={key}
              className="flex justify-between gap-3 px-3 py-2 text-sm"
            >
              <Span>{row.label}</Span>
              <Span className="tabular-nums">{hours(row.total)}</Span>
            </Div>
          ))}
        </Div>
      }
    />
  );
}

export function TimesheetListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const [grid, setGrid] = useState(false);
  const period = form?.watch("period") ?? TimesheetPeriod.ALL;
  const projectId = form?.watch("projectId");
  const weekStart =
    data?.periodStart && WEEK_PERIODS.includes(period)
      ? data.periodStart
      : null;

  const edit = (entry: Entry): void => {
    void import("../[entryId]/update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { entryId: entry.id },
        data: {
          entryDate: pickerDay(entry.entryDate),
          hours: entry.hours,
          startTime: entry.startTime ?? undefined,
          endTime: entry.endTime ?? undefined,
          breakMinutes: entry.breakMinutes,
          description: entry.description,
          taskId: entry.taskId,
          billable: entry.billable,
          hourlyRate: entry.hourlyRate ?? undefined,
        },
      }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: projectId ? { projectId } : undefined,
      }),
    );
  };

  const rows = (data?.entries ?? []).map((entry) => ({
    id: entry.id,
    title: `${hours(entry.hours)} · ${entry.description}`,
    subtitle: [
      formatDocDate(entry.entryDate, locale),
      ...(entry.startTime ? [`${entry.startTime}–${entry.endTime}`] : []),
      entry.employeeName,
      entry.projectName,
    ].join(" · "),
    muted: !entry.billable,
    onOpen: entry.canChange ? (): void => edit(entry) : undefined,
    cells: {
      date: formatDocDate(entry.entryDate, locale),
      employee: entry.employeeName,
      project: entry.taskTitle
        ? `${entry.projectName} · ${entry.taskTitle}`
        : entry.projectName,
      description: entry.description,
      times: entry.startTime
        ? t("widget.times", {
            start: entry.startTime,
            end: entry.endTime ?? "",
            minutes: String(entry.breakMinutes),
          })
        : "",
      hours: hours(entry.hours),
      state: entry.inDraft
        ? t("widget.inInvoiceDraft")
        : entry.invoiceNumber
          ? t("widget.billedOn", { invoice: entry.invoiceNumber })
          : t(entry.billingState),
    },
  }));

  return (
    <ProjectsListShell
      title={t("timesheetList.title")}
      createLabel={data?.canWrite ? t("widget.logTime") : undefined}
      onCreate={data?.canWrite ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <>
          <ProjectsFilterChips
            values={TimesheetPeriodDB}
            current={period}
            label={(value) => t(value)}
            onSelect={(value) => {
              form?.setValue("page", 1, { shouldDirty: true });
              form?.setValue("period", value, { shouldDirty: true });
            }}
          />
          {weekStart ? (
            <Button
              type="button"
              size="sm"
              variant={grid ? "secondary" : "ghost"}
              aria-pressed={grid}
              onClick={() => setGrid(!grid)}
            >
              {t("widget.weekGrid")}
            </Button>
          ) : null}
          {data && data.workingTimeNotes.length > 0 ? (
            <Div className="w-full">
              <WorkingTimeNotes
                title={t("response.workingTimeNotes")}
                notes={data.workingTimeNotes}
              />
            </Div>
          ) : null}
          {data?.dashboardView && (
            <Div className="w-full">
              <SenseDashboardWidget inline filters={<></>} />
            </Div>
          )}
        </>
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "date", label: t("fields.entryDate.label") },
        { id: "employee", label: t("fields.employeeId.label") },
        { id: "project", label: t("fields.projectId.label") },
        { id: "description", label: t("fields.entryDescription.label") },
        { id: "times", label: t("widget.timesColumn") },
        { id: "hours", label: t("fields.hours.label"), numeric: true },
        { id: "state", label: t("fields.billingState.label") },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyTimesheets")}
      emptyHint={t("widget.emptyTimesheetsHint")}
      body={
        grid && weekStart && data && data.entries.length > 0 ? (
          <WeekGrid start={weekStart} entries={data.entries} />
        ) : undefined
      }
    />
  );
}

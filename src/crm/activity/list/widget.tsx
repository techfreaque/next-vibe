"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { type JSX, useState } from "react";

import { CrmActivityDue, type CrmActivityDueValue } from "../../enum";
import type definition from "./definition";
import type { CrmActivityListResponseOutput } from "./definition";

type Activity = CrmActivityListResponseOutput["activities"][number];

export function CrmActivityListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const [doneId, setDoneId] = useState<string | undefined>();
  const due = form?.watch("due");
  const mine = form?.watch("mine") === true;

  const openOpportunity = (activity: Activity): void => {
    void import("../../opportunity/[opportunityId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          urlPathParams: { opportunityId: activity.opportunityId },
        }),
    );
  };
  const markDone = (activity: Activity): void => {
    setDoneId(activity.id);
    void import("../[activityId]/done/definition")
      .then(({ default: endpoint }) =>
        apiClient.mutate(
          endpoint.POST,
          logger,
          user,
          undefined,
          { activityId: activity.id },
          locale,
        ),
      )
      .then(async () => {
        await read?.refetch?.();
        setDoneId(undefined);
        return undefined;
      });
  };
  const preset = (
    nextDue: typeof CrmActivityDueValue,
    nextMine: boolean,
  ): void => {
    const active = due === nextDue && mine === nextMine;
    form?.setValue("due", active ? undefined : nextDue, { shouldDirty: true });
    form?.setValue("mine", active || !nextMine ? undefined : true, {
      shouldDirty: true,
    });
  };

  const activities = data?.activities ?? [];
  const dateCell = (activity: Activity): JSX.Element => (
    <Span
      className={cn(
        "tabular-nums",
        activity.overdue && "font-medium text-destructive",
      )}
    >
      {activity.dueDate ? formatDocDate(activity.dueDate, locale) : ""}
    </Span>
  );
  const summaryCell = (activity: Activity): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      <Span className="font-medium">
        {t(activity.kind)}: {activity.summary}
      </Span>
      {interactive ? (
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm"
          onClick={() => openOpportunity(activity)}
        >
          {activity.opportunityTitle}
        </Button>
      ) : (
        <Span className="text-sm text-muted-foreground">
          {activity.opportunityTitle}
        </Span>
      )}
    </Div>
  );
  const doneButton = (activity: Activity): JSX.Element | null =>
    interactive && data?.canWrite && activity.doneAt === null ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={doneId === activity.id}
        onClick={() => markDone(activity)}
      >
        {t("activityList.widget.markDone")}
      </Button>
    ) : null;
  const rows = activities.map((activity) => ({
    id: activity.id,
    cells: {
      summary: summaryCell(activity),
      due: dateCell(activity),
      assigned: activity.assignedName ?? "",
      action: doneButton(activity),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {activities.map((activity) => (
        <Div
          key={activity.id}
          className="flex flex-col gap-1.5 px-3 py-2 text-sm"
        >
          {summaryCell(activity)}
          <Div className="flex flex-wrap items-center justify-between gap-2">
            {dateCell(activity)}
            {doneButton(activity)}
          </Div>
        </Div>
      ))}
    </Div>
  );
  const title = t("activityList.title");
  const presets = [
    {
      id: "overdue",
      label: t("activityList.widget.presetOverdue"),
      due: CrmActivityDue.OVERDUE,
      mine: true,
    },
    {
      id: "today",
      label: t("activityList.widget.presetToday"),
      due: CrmActivityDue.TODAY,
      mine: false,
    },
    {
      id: "week",
      label: t("activityList.widget.presetWeek"),
      due: CrmActivityDue.WEEK,
      mine: false,
    },
  ];

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        backButton={
          interactive &&
          navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="size-4" />
              {t("widget.back")}
            </Button>
          )
        }
      />
      {interactive && (
        <Div className="flex flex-wrap items-center gap-1">
          {presets.map((item) => {
            const active = due === item.due && mine === item.mine;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={active ? "secondary" : "ghost"}
                aria-pressed={active}
                onClick={() => preset(item.due, item.mine)}
              >
                {item.label}
              </Button>
            );
          })}
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("errors.noCompany")} />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "summary", label: t("response.summary") },
            { id: "due", label: t("response.dueDate") },
            { id: "assigned", label: t("response.assignedName") },
            { id: "action", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("activityList.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}

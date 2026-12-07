"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { ProjectTaskStatus, type ProjectTaskStatusValue } from "../../../enum";
import {
  ProjectsBackButton,
  TaskStatusPill,
  useHoursLabel,
} from "../../../shared/widget-parts";
import type definition from "./definition";

const NEXT_STATUS: Partial<
  Record<typeof ProjectTaskStatusValue, typeof ProjectTaskStatusValue>
> = {
  [ProjectTaskStatus.TODO]: ProjectTaskStatus.IN_PROGRESS,
  [ProjectTaskStatus.IN_PROGRESS]: ProjectTaskStatus.REVIEW,
  [ProjectTaskStatus.REVIEW]: ProjectTaskStatus.DONE,
};

const STATUS_VARIANT = {
  [ProjectTaskStatus.TODO]: "muted",
  [ProjectTaskStatus.IN_PROGRESS]: "info",
  [ProjectTaskStatus.REVIEW]: "warning",
  [ProjectTaskStatus.DONE]: "success",
  [ProjectTaskStatus.CANCELLED]: "muted",
} as const;

export function TaskGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();

  if (!data) {
    return (
      <AdminRecordDetail
        title={t("taskGet.title")}
        backButton={<ProjectsBackButton />}
        state={{ kind: "loading", label: t("widget.loading") }}
      />
    );
  }

  const taskId = data.id;
  const next = NEXT_STATUS[data.status];
  const move = (status: typeof ProjectTaskStatusValue): void => {
    void import("../move/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { taskId },
        data: { status },
      }),
    );
  };
  const edit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, { urlPathParams: { taskId } }),
    );
  };
  const logTime = (): void => {
    void import("../../../timesheet/create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: { projectId: data.projectId, taskId },
      }),
    );
  };
  const openProject = (): void => {
    void import("../../../project/[projectId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { projectId: data.projectId },
      }),
    );
  };
  const openTask = (id: string): void => {
    void import("./definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { taskId: id } }),
    );
  };

  return (
    <AdminRecordDetail
      locale={locale}
      title={data.title}
      subtitle={data.projectName}
      status={{
        status: data.status,
        variant: STATUS_VARIANT[data.status],
        label: t(data.status),
      }}
      backButton={<ProjectsBackButton />}
      primaryAction={
        data.canWrite && next
          ? {
              key: "move",
              label: t("widget.moveTo", { status: t(next) }),
              onClick: () => move(next),
            }
          : { key: "log", label: t("widget.logTime"), onClick: logTime }
      }
      secondaryActions={[
        ...(data.canWrite && next
          ? [{ key: "log", label: t("widget.logTime"), onClick: logTime }]
          : []),
        {
          key: "project",
          label: t("widget.openProject"),
          onClick: openProject,
        },
      ]}
      moreActions={
        data.canWrite
          ? [
              { key: "edit", label: t("widget.edit"), onClick: edit },
              ...(data.status === ProjectTaskStatus.CANCELLED ||
              data.status === ProjectTaskStatus.DONE
                ? [
                    {
                      key: "reopen",
                      label: t("widget.reopen"),
                      onClick: () => move(ProjectTaskStatus.TODO),
                    },
                  ]
                : [
                    {
                      key: "cancel",
                      label: t("widget.cancelTask"),
                      onClick: () => move(ProjectTaskStatus.CANCELLED),
                      destructive: true,
                    },
                  ]),
            ]
          : undefined
      }
      facts={[
        {
          key: "hours",
          label: t("response.loggedHours"),
          value:
            data.plannedHours === null
              ? hours(data.loggedHours)
              : t("widget.hoursOfBudget", {
                  logged: hours(data.loggedHours),
                  budget: hours(data.plannedHours),
                }),
        },
        {
          key: "deadline",
          label: t("fields.deadline.label"),
          value: data.deadline
            ? formatDocDate(data.deadline, locale)
            : undefined,
        },
        {
          key: "assignee",
          label: t("fields.assigneeEmployeeId.label"),
          value: data.assigneeName ?? undefined,
        },
      ]}
    >
      <Div className="flex min-w-0 flex-col gap-4">
        <SectionGroup title={t("widget.sectionTask")}>
          <DetailGrid columns={2}>
            <DetailField
              label={t("fields.priority.label")}
              value={t(data.priority)}
            />
            <DetailField
              label={t("fields.parentId.label")}
              value={data.parentTitle}
            />
            <DetailField
              label={t("response.completedAt")}
              value={
                data.completedAt
                  ? formatDocDate(data.completedAt, locale)
                  : null
              }
            />
          </DetailGrid>
          {data.description ? (
            <Span className="text-sm whitespace-pre-line">
              {data.description}
            </Span>
          ) : null}
        </SectionGroup>
        {data.subtasks.length > 0 ? (
          <SectionGroup title={t("widget.subtasks")}>
            <Div className="flex flex-col divide-y">
              {data.subtasks.map((subtask) => (
                <Div
                  key={subtask.id}
                  tabIndex={0}
                  onClick={() => openTask(subtask.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      openTask(subtask.id);
                    }
                  }}
                  className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm hover:bg-muted/40"
                >
                  <Span>{subtask.title}</Span>
                  <TaskStatusPill status={subtask.status} />
                </Div>
              ))}
            </Div>
          </SectionGroup>
        ) : null}
      </Div>
    </AdminRecordDetail>
  );
}

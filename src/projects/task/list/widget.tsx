"use client";

import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { ProjectsScope, ProjectsScopeDB, ProjectTaskStatus } from "../../enum";
import {
  ProjectsFilterChips,
  ProjectsListShell,
} from "../../shared/list-shell";
import { TaskStatusPill, useHoursLabel } from "../../shared/widget-parts";
import type definition from "./definition";
import type { TaskListResponseOutput } from "./definition";

type Task = TaskListResponseOutput["tasks"][number];

function statusPill(status: Task["status"]): JSX.Element {
  return <TaskStatusPill status={status} />;
}

export function TaskListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const onPick = usePickerCallback<{ id: string; title: string }>();
  const scope = form?.watch("scope") ?? ProjectsScope.ALL;
  const projectId = form?.watch("projectId");

  const open = (task: Task): void => {
    if (onPick) {
      onPick({ id: task.id, title: task.title });
      navigation.pop();
      return;
    }
    void import("../[taskId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { taskId: task.id },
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

  const rows = (data?.tasks ?? []).map((task) => ({
    id: task.id,
    title: task.title,
    subtitle: [task.projectName, task.assigneeName].filter(Boolean).join(" · "),
    muted: task.status === ProjectTaskStatus.CANCELLED,
    onOpen: (): void => open(task),
    cells: {
      title: task.title,
      project: task.projectName,
      assignee: task.assigneeName ?? "",
      priority: t(task.priority),
      deadline: task.deadline ? formatDocDate(task.deadline, locale) : "",
      hours:
        task.plannedHours === null
          ? hours(task.loggedHours)
          : t("widget.hoursOfBudget", {
              logged: hours(task.loggedHours),
              budget: hours(task.plannedHours),
            }),
      status: statusPill(task.status),
    },
  }));

  return (
    <ProjectsListShell
      title={t("taskList.title")}
      subtitle={
        data
          ? t("widget.count", {
              shown: String(data.tasks.length),
              total: String(data.total),
            })
          : undefined
      }
      createLabel={data?.canWrite && !onPick ? t("widget.newTask") : undefined}
      onCreate={data?.canWrite && !onPick ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) =>
        form?.setValue("search", value, { shouldDirty: true })
      }
      filters={
        <ProjectsFilterChips
          values={ProjectsScopeDB}
          current={scope}
          label={(value) =>
            value === ProjectsScope.MINE ? t("widget.myTasks") : t(value)
          }
          onSelect={(value) =>
            form?.setValue("scope", value, { shouldDirty: true })
          }
        />
      }
      loaded={data !== undefined}
      columns={[
        { id: "title", label: t("fields.title.label") },
        { id: "project", label: t("fields.projectId.label") },
        { id: "assignee", label: t("fields.assigneeEmployeeId.label") },
        { id: "priority", label: t("fields.priority.label") },
        { id: "deadline", label: t("fields.deadline.label") },
        { id: "hours", label: t("response.loggedHours"), numeric: true },
        { id: "status", label: t("fields.taskStatus.label") },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyTasks")}
      emptyHint={t("widget.emptyTasksHint")}
    />
  );
}

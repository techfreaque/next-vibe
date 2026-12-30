"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { ControlPanelNewButton } from "next-vibe/unified-ui/templates/control-panel";
import {
  type JSX,
  type ReactNode,
  type RefObject,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ProjectsScope,
  ProjectsScopeDB,
  ProjectStatus,
  ProjectTaskStatus,
  TaskInbox,
} from "../../enum";
import projectList, {
  type ProjectListResponseOutput,
} from "../../project/list/definition";
import {
  ProjectsFilterChips,
  ProjectsListShell,
} from "../../shared/list-shell";
import { TaskStatusPill, useHoursLabel } from "../../shared/widget-parts";
import type definition from "./definition";
import type { TaskListResponseOutput } from "./definition";

type Task = TaskListResponseOutput["tasks"][number];

const finishIcon = <Check className="size-4" aria-hidden="true" />;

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
    subtitle: [
      task.projectName,
      task.assigneeName,
      task.dueDate && formatDocDate(task.dueDate, locale),
      task.overdue && t("enums.inbox.overdue"),
    ]
      .filter(Boolean)
      .join(" · "),
    muted: task.status === ProjectTaskStatus.CANCELLED,
    onOpen: (): void => open(task),
    cells: {
      title: task.title,
      project: task.projectName,
      assignee: task.assigneeName ?? "",
      priority: t(task.priority),
      deadline: task.dueDate
        ? [
            formatDocDate(task.dueDate, locale),
            task.overdue && t("enums.inbox.overdue"),
          ]
            .filter(Boolean)
            .join(" · ")
        : "",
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
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <ProjectsFilterChips
          values={ProjectsScopeDB}
          current={scope}
          label={(value) =>
            value === ProjectsScope.MINE ? t("widget.myTasks") : t(value)
          }
          onSelect={(value) => {
            form?.setValue("page", 1, { shouldDirty: true });
            form?.setValue("scope", value, { shouldDirty: true });
          }}
        />
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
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

/** "Fix login #ERP #urgent" -> title "Fix login", tags ["ERP", "urgent"]. */
export function parseQuickTask(line: string): {
  title: string;
  tags: string[];
} {
  const tags: string[] = [];
  const words = line.split(/\s+/u).filter((word) => {
    if (/^#[\p{L}\p{N}_/-]+$/u.test(word)) {
      tags.push(word.slice(1));
      return false;
    }
    return true;
  });
  return { title: words.join(" ").trim(), tags };
}

/**
 * Quick add above the board: type one line, press Enter. "#tag" words become
 * tags; the task lands in the filtered project and status (else To do).
 */
function TaskQuickAdd({
  projects,
  inputRef,
  onOpenDetails,
}: {
  inputRef: RefObject<InputRefObject | null>;
  onOpenDetails?: (line: string) => void;
  projects: ProjectListResponseOutput["projects"];
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const filterProject = form?.watch("projectId");
  const filterStatus = form?.watch("status");
  const filterTag = form?.watch("tag");
  const [line, setLine] = useState("");
  const [chosenProject, setChosenProject] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState<string>();
  const selectedProject =
    projects.find((project) => project.id === chosenProject) ??
    (projects.length === 1 ? projects[0] : undefined);
  const projectId = filterProject ?? selectedProject?.id;
  if (projects.length === 0 && !filterProject) {
    return null;
  }
  const submit = async (): Promise<void> => {
    const parsed = parseQuickTask(line);
    if (!parsed.title || !projectId || saving) {
      return;
    }
    setSaving(true);
    setError(undefined);
    const create = await import("../create/definition");
    const response = await apiClient.mutate(
      create.default.POST,
      logger,
      user,
      {
        projectId,
        title: parsed.title,
        status: filterStatus ?? ProjectTaskStatus.TODO,
        tags: [...parsed.tags, ...(filterTag ? [filterTag] : [])],
      },
      undefined,
      locale,
    );
    setSaving(false);
    if (!response.success) {
      setError(response.message);
      return;
    }
    setLine("");
    setSaved(response.data.task.title);
    inputRef.current?.focus();
    const list = await import("./definition");
    await apiClient.refetchEndpointVariants(list.default.GET, logger);
  };
  return (
    <Div className="flex min-w-0 flex-col gap-1 px-3 pt-1 pb-3 @3xl/rw:px-4">
      <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
        <Div className="min-w-32 flex-1">
          <Input
            ref={inputRef}
            value={line}
            onChangeText={(value) => {
              setLine(value);
              setError(undefined);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "project-quick-add-error" : undefined}
            placeholder={t("widget.quickAddPlaceholder")}
            aria-label={t("widget.quickAddPlaceholder")}
            readOnly={saving}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void submit();
              }
            }}
          />
        </Div>
        {!filterProject && projects.length > 1 && (
          <Select
            value={projectId}
            onValueChange={(value: string) => setChosenProject(value)}
          >
            <SelectTrigger className="h-auto min-h-9 w-full min-w-0 basis-full text-left @md/rw:w-auto @md/rw:basis-auto [&>span]:line-clamp-none [&>span]:whitespace-normal [&>span]:break-words">
              <SelectValue placeholder={t("fields.projectId.label")}>
                {selectedProject?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem
                  key={project.id}
                  value={project.id}
                  label={project.name}
                  className="[&_span]:whitespace-normal [&_span]:break-words"
                >
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button
          type="button"
          size="sm"
          disabled={saving || !projectId || !parseQuickTask(line).title}
          onClick={() => void submit()}
        >
          <Plus className="size-4" aria-hidden="true" />
          {t("widget.quickAdd")}
        </Button>
      </Div>
      <Div className="flex flex-wrap items-baseline gap-x-3">
        {error ? (
          <Span
            id="project-quick-add-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {error}
          </Span>
        ) : saved ? (
          <Span aria-live="polite" className="text-xs text-muted-foreground">
            {t("widget.taskAdded", { title: saved })}
          </Span>
        ) : null}
        {onOpenDetails && (
          <Button
            type="button"
            size="unset"
            variant="link"
            className="min-h-8 px-0 text-xs"
            onClick={() => onOpenDetails(line)}
          >
            {t("widget.sectionMore")}
          </Button>
        )}
      </Div>
    </Div>
  );
}

function useTaskProjects(
  companyId: string | undefined,
): ProjectListResponseOutput | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const projectOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          status: ProjectStatus.ACTIVE,
          scope: ProjectsScope.ALL,
          page: 1,
          pageSize: 200,
        },
        queryOptions: { enabled: Boolean(companyId) },
      },
    }),
    [companyId],
  );
  return useEndpoint(projectList, projectOptions, logger, user).read?.data;
}

/** Board extras on the shared collection canvas. */
export function TaskCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [notice, setNotice] = useState<
    | { text: string; error: true }
    | { text: string; error: false; taskId: string; projectId: string }
  >();
  const [finishing, setFinishing] = useState(false);
  const quickTaskInput = useRef<InputRefObject>(null);
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const companyId = interactive
    ? (data?.selectedCompanyId ?? undefined)
    : undefined;
  const projectListData = useTaskProjects(companyId);
  const projects =
    projectListData?.selectedCompanyId === companyId
      ? projectListData?.projects
      : undefined;
  const filterProject = form?.watch("projectId");
  const filterStatus = form?.watch("status");
  const showOverdue = form?.watch("inbox") === TaskInbox.OVERDUE;
  const filterTag = form?.watch("tag");
  const taskProject =
    filterProject ?? (projects?.length === 1 ? projects[0]?.id : undefined);

  const firstProject =
    !filterProject && data?.total === 0 && projects?.length === 0;
  const createProject = (): void => {
    void import("../../project/create/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, { data: { companyId } }),
    );
  };
  const createTask = (line = ""): void => {
    const draft = parseQuickTask(line);
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: {
          projectId: taskProject,
          status: filterStatus,
          title: draft.title || undefined,
          tags: [...draft.tags, ...(filterTag ? [filterTag] : [])],
        },
      }),
    );
  };
  const createAction =
    interactive && data?.canWrite ? (
      <ControlPanelNewButton
        locale={locale}
        label={firstProject ? t("widget.newProject") : t("widget.newTask")}
        onClick={
          firstProject
            ? createProject
            : (): void => {
                if (filterProject && !showOverdue && quickTaskInput.current) {
                  quickTaskInput.current.focus();
                } else {
                  createTask();
                }
              }
        }
      />
    ) : undefined;
  const finish = async (
    id: string,
    projectId: string,
    title: string,
  ): Promise<void> => {
    setFinishing(true);
    setNotice(undefined);
    try {
      const { default: move } = await import("../[taskId]/move/definition");
      const result = await apiClient.mutate(
        move.POST,
        logger,
        user,
        { status: ProjectTaskStatus.DONE },
        { taskId: id },
        locale,
      );
      setNotice(
        result.success
          ? {
              text: t("widget.taskFinished", { title }),
              error: false,
              taskId: id,
              projectId,
            }
          : { text: result.message, error: true },
      );
      if (result.success) {
        const { default: list } = await import("./definition");
        await apiClient.refetchEndpointVariants(list.GET, logger);
      }
    } finally {
      setFinishing(false);
    }
  };
  const logCompletedTask = (): void => {
    if (!notice || notice.error) {
      return;
    }
    const { taskId, projectId } = notice;
    void import("../../timesheet/create/definition").then(({ default: time }) =>
      navigation.push(time.POST, { data: { taskId, projectId } }),
    );
  };
  const openOverdueProjects = (): void => {
    navigation.push(projectList.GET, {
      data: { companyId, onlyOverdue: true },
    });
  };
  const quickAdd = interactive &&
    data?.canWrite &&
    (filterProject || projects) && (
      <TaskQuickAdd
        projects={projects ?? []}
        inputRef={quickTaskInput}
        onOpenDetails={filterProject && !showOverdue ? createTask : undefined}
      />
    );
  return (
    <CollectionSlots
      buttons={createAction}
      toolbarLeading={
        showOverdue && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openOverdueProjects}
          >
            {t("widget.overdueProjects")}
          </Button>
        )
      }
      rowActions={(row) => {
        const { id, projectId, title } = row;
        return !interactive ||
          !data?.canWrite ||
          finishing ||
          typeof id !== "string" ||
          typeof projectId !== "string" ||
          typeof title !== "string" ||
          row.status === ProjectTaskStatus.DONE ||
          row.status === ProjectTaskStatus.CANCELLED
          ? []
          : [
              {
                id: "finish",
                label: t("widget.finishTask"),
                placement: "button",
                phoneIcon: finishIcon,
                showOnPhone: true,
                run: () => void finish(id, projectId, title),
              },
            ];
      }}
      scopeFilters={filterProject ? ["projectId"] : undefined}
      renderCell={(column, value, row) =>
        column === "dueDate" &&
        typeof value === "string" &&
        (row.overdue === true || !row.deadline) ? (
          <Span className="flex flex-wrap gap-x-1.5">
            <Span>{formatDocDate(value, locale)}</Span>
            {!row.deadline && (
              <Span className="text-muted-foreground">
                {t("widget.projectDeadline")}
              </Span>
            )}
            {row.overdue === true && (
              <Span className="font-medium text-destructive">
                {t("enums.inbox.overdue")}
              </Span>
            )}
          </Span>
        ) : undefined
      }
      header={
        <>
          {notice && (
            <Div className="flex flex-wrap items-center gap-2 px-3 py-2">
              <Span
                aria-live={notice.error ? "assertive" : "polite"}
                className={
                  notice.error
                    ? "text-sm text-destructive"
                    : "text-sm text-muted-foreground"
                }
              >
                {notice.text}
              </Span>
              {!notice.error && (
                <Button type="button" size="sm" onClick={logCompletedTask}>
                  {t("widget.logTime")}
                </Button>
              )}
            </Div>
          )}
          {showOverdue ? undefined : quickAdd}
        </>
      }
      footer={showOverdue ? quickAdd : undefined}
    >
      {children}
    </CollectionSlots>
  );
}

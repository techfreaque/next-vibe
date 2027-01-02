"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Markdown } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { Textarea } from "next-vibe/ui/components/textarea";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import {
  RecordChatter,
  type RecordChatterEvent,
} from "next-vibe/unified-ui/templates/record/chatter";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { type JSX, type ReactNode, useState } from "react";

import {
  ProjectTaskStatus,
  ProjectTaskStatusDB,
  TaskActivityKind,
} from "../../../enum";
import {
  ProjectsBackButton,
  TASK_VARIANT,
  TaskStatusPill,
  useHoursLabel,
} from "../../../shared/widget-parts";
import { formatTaskLink } from "../../shared/links";
import type definition from "./definition";
import type { TaskGetResponseOutput } from "./definition";

type Task = TaskGetResponseOutput;

/** Label key of each field an edit can change, for the activity log. */
const FIELD_LABEL = {
  title: "fields.title.label",
  description: "fields.taskDescription.label",
  parentId: "fields.parentId.label",
  assigneeEmployeeId: "fields.assigneeEmployeeId.label",
  assigneeLabel: "fields.assigneeLabel.label",
  priority: "fields.priority.label",
  deadline: "fields.deadline.label",
  plannedHours: "fields.plannedHours.label",
  tags: "fields.tags.label",
  links: "fields.links.label",
} as const;

function isFieldKey(key: string): key is keyof typeof FIELD_LABEL {
  return Object.hasOwn(FIELD_LABEL, key);
}

function isUrl(target: string): boolean {
  return /^https?:\/\//iu.test(target);
}

export function TaskGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();

  const response = useWidgetResponse();

  if (!data || response?.success === false) {
    return (
      <AdminRecordDetail
        title={t("taskGet.title")}
        backButton={<ProjectsBackButton />}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("widget.loading") }
        }
      />
    );
  }
  return <TaskRecord data={data} key={data.id} />;
}

function TaskRecord({ data }: { data: Task }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const read = useWidgetEndpointMutations()?.read;
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const recordPage = useRecordPage();
  const hours = useHoursLabel();
  const interactive = isInteractive && !responseOnly;
  const canWrite = interactive && data.canWrite;
  const [pendingStatus, setPendingStatus] = useState<string>();
  const [moveError, setMoveError] = useState<string>();
  const [savedStatus, setSavedStatus] = useState<string>();
  const [comment, setComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentError, setCommentError] = useState<string>();
  const taskId = data.id;
  const dueDate = data.dueDate ?? data.deadline;

  const refresh = async (): Promise<void> => {
    await read?.refetch?.();
    const list = await import("../../list/definition");
    await apiClient.refetchEndpointVariants(list.default.GET, logger);
  };
  const move = async (status: string): Promise<void> => {
    const next = ProjectTaskStatusDB.find((value) => value === status);
    if (!next || pendingStatus) {
      return;
    }
    setMoveError(undefined);
    setPendingStatus(next);
    try {
      const { default: endpoint } = await import("../move/definition");
      const result = await apiClient.mutate(
        endpoint.POST,
        logger,
        user,
        { status: next },
        { taskId },
        locale,
      );
      if (!result.success) {
        setMoveError(result.message);
      } else {
        setSavedStatus(next);
      }
      await refresh();
    } finally {
      setPendingStatus(undefined);
    }
  };
  const postComment = async (): Promise<void> => {
    const body = comment.trim();
    if (!body || posting) {
      return;
    }
    setPosting(true);
    setCommentError(undefined);
    const def = await import("../comment/definition");
    const result = await apiClient.mutate(
      def.default.POST,
      logger,
      user,
      { body },
      { taskId },
      locale,
    );
    setPosting(false);
    if (!result.success) {
      setCommentError(result.message);
      return;
    }
    setComment("");
    await refresh();
  };
  const edit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { taskId },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const addSubtask = (): void => {
    void import("../../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: { projectId: data.projectId, parentId: taskId },
      }),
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

  // Every stage but Cancelled on the main path; Cancelled shows while the
  // task is in it.
  const stages = ProjectTaskStatusDB.filter(
    (status) =>
      status !== ProjectTaskStatus.CANCELLED || data.status === status,
  );
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((status) => ({ value: status, label: t(status) }))}
      value={data.status}
      onSelect={canWrite ? (status): void => void move(status) : undefined}
      pendingValue={pendingStatus}
      error={moveError !== undefined}
      errorMessage={moveError}
    />
  );

  const closed =
    data.status === ProjectTaskStatus.DONE ||
    data.status === ProjectTaskStatus.CANCELLED;
  const buttons: ReactNode = canWrite ? (
    <>
      <Button
        type="button"
        size="sm"
        disabled={pendingStatus !== undefined}
        onClick={closed ? logTime : () => void move(ProjectTaskStatus.DONE)}
      >
        {closed ? t("widget.logTime") : t("widget.finishTask")}
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={edit}>
        {t("widget.edit")}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="sm" variant="ghost">
            {t("widget.moreTaskActions")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {!closed && (
            <DropdownMenuItem onSelect={logTime}>
              {t("widget.logTime")}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={addSubtask}>
            {t("widget.addSubtask")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={pendingStatus !== undefined}
            onSelect={() =>
              void move(
                closed ? ProjectTaskStatus.TODO : ProjectTaskStatus.CANCELLED,
              )
            }
          >
            {closed ? t("widget.reopen") : t("widget.cancelTask")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  ) : null;

  const author = (activity: Task["activities"][number]): string =>
    activity.authorAgent
      ? t("widget.agentAuthor", { name: activity.authorAgent })
      : (activity.authorName ?? t("widget.someone"));
  const events = data.activities.map((activity): RecordChatterEvent => {
    const date = new Date(activity.createdAt);
    const who = author(activity);
    switch (activity.kind) {
      case TaskActivityKind.COMMENT:
        return {
          id: activity.id,
          date,
          label: t("widget.activityComment", { author: who }),
          tone: activity.authorAgent ? "default" : "warning",
          content: activity.body ? <Markdown content={activity.body} /> : null,
        };
      case TaskActivityKind.STATUS:
        return {
          id: activity.id,
          date,
          label: t("widget.activityStatus", {
            author: who,
            from: activity.fromStatus ? t(activity.fromStatus) : "",
            to: activity.toStatus ? t(activity.toStatus) : "",
          }),
          tone:
            activity.toStatus === ProjectTaskStatus.DONE
              ? "success"
              : activity.toStatus === ProjectTaskStatus.CANCELLED
                ? "danger"
                : "default",
        };
      case TaskActivityKind.UPDATED:
        return {
          id: activity.id,
          date,
          label: t("widget.activityUpdated", {
            author: who,
            fields: activity.changedFields
              .map((field) =>
                isFieldKey(field) ? t(FIELD_LABEL[field]) : field,
              )
              .join(", "),
          }),
        };
      case TaskActivityKind.CREATED:
      default:
        return {
          id: activity.id,
          date,
          label: t("widget.activityCreated", { author: who }),
          tone: "success",
        };
    }
  });

  const composer = canWrite ? (
    <Div className="flex min-w-0 flex-col gap-2">
      <Textarea
        value={comment}
        onChangeText={setComment}
        placeholder={t("widget.commentPlaceholder")}
        minRows={2}
        maxRows={12}
        disabled={posting}
        aria-describedby={commentError ? "task-comment-error" : undefined}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void postComment();
          }
        }}
      />
      <Div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={posting || comment.trim() === ""}
          onClick={() => void postComment()}
        >
          {t("widget.postComment")}
        </Button>
        {commentError && (
          <Span
            id="task-comment-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {commentError}
          </Span>
        )}
      </Div>
    </Div>
  ) : null;

  const chatter = (
    <Div className="flex min-w-0 flex-col gap-3">
      {composer}
      <RecordChatter
        locale={locale}
        title={t("widget.activityLog")}
        events={events}
        empty={
          <Span className="text-sm text-muted-foreground">
            {t("widget.noActivity")}
          </Span>
        }
      />
    </Div>
  );

  const savedNotice = savedStatus === ProjectTaskStatus.DONE &&
    data.status === ProjectTaskStatus.DONE && (
      <Span aria-live="polite" className="text-sm text-muted-foreground">
        {t("widget.taskFinished", { title: data.title })}
      </Span>
    );
  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={data.title}
        subtitle={
          interactive ? (
            <Button
              type="button"
              variant="link"
              size="unset"
              className="h-auto p-0 text-sm text-muted-foreground"
              onClick={openProject}
            >
              {data.projectName}
            </Button>
          ) : (
            data.projectName
          )
        }
        badges={
          <Div className="flex flex-row flex-wrap items-center gap-1.5">
            <StatusPill
              status={data.status}
              variant={TASK_VARIANT[data.status]}
              label={t(data.status)}
            />
            {data.newFromPeople && (
              <StatusPill
                status="new"
                variant="warning"
                label={t("enums.inbox.newFromPeople")}
              />
            )}
            {data.tags.map((tag) => (
              <Span
                key={tag}
                className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                #{tag}
              </Span>
            ))}
          </Div>
        }
      />
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("widget.sectionTask")}
          empty={t("widget.noValue")}
          fields={[
            {
              id: "assignee",
              label: t("fields.assigneeEmployeeId.label"),
              value: data.assigneeName,
            },
            {
              id: "priority",
              label: t("fields.priority.label"),
              value: t(data.priority),
            },
            {
              id: "deadline",
              label: t("fields.deadline.label"),
              value: dueDate ? (
                <Span className="flex flex-wrap gap-x-1.5">
                  <Span>{formatDocDate(dueDate, locale)}</Span>
                  {!data.deadline && (
                    <Span className="text-muted-foreground">
                      {t("widget.projectDeadline")}
                    </Span>
                  )}
                  {data.overdue && (
                    <Span className="text-destructive">
                      {t("enums.inbox.overdue")}
                    </Span>
                  )}
                </Span>
              ) : null,
            },
            {
              id: "parent",
              label: t("fields.parentId.label"),
              value:
                data.parentId && data.parentTitle ? (
                  interactive ? (
                    <Button
                      type="button"
                      variant="link"
                      size="unset"
                      className="h-auto p-0 text-start"
                      onClick={() => data.parentId && openTask(data.parentId)}
                    >
                      {data.parentTitle}
                    </Button>
                  ) : (
                    data.parentTitle
                  )
                ) : null,
            },
          ]}
        />
        <RecordFieldGroup
          title={t("widget.sectionHistory")}
          empty={t("widget.noValue")}
          fields={[
            {
              id: "createdBy",
              label: t("response.createdBy"),
              value: data.createdByName,
            },
            {
              id: "createdAt",
              label: t("response.createdAt"),
              value: formatDocDate(data.createdAt, locale),
            },
            {
              id: "hours",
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
              id: "completedAt",
              label: t("response.completedAt"),
              value: data.completedAt
                ? formatDocDate(data.completedAt, locale)
                : null,
            },
          ]}
        />
      </RecordFieldGroups>
      {data.description ? (
        <Div className="min-w-0 border-t pt-3 text-sm">
          <Markdown content={data.description} />
        </Div>
      ) : null}
      {data.links.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-1.5 border-t pt-3">
          <Span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t("fields.links.label")}
          </Span>
          {data.links.map((link) =>
            isUrl(link.target) ? (
              <ExternalLink
                key={link.target}
                href={link.target}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary underline-offset-4 [overflow-wrap:anywhere] hover:underline"
              >
                {link.label ?? link.target}
              </ExternalLink>
            ) : (
              <Span
                key={link.target}
                className="font-mono text-sm [overflow-wrap:anywhere]"
              >
                {formatTaskLink(link)}
              </Span>
            ),
          )}
        </Div>
      )}
      {data.subtasks.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-1 border-t pt-3">
          <Span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t("widget.subtasks")}
          </Span>
          <Div className="flex flex-col divide-y">
            {data.subtasks.map((subtask) => (
              <Button
                key={subtask.id}
                type="button"
                variant="ghost"
                onClick={() => openTask(subtask.id)}
                className="h-auto justify-between gap-3 rounded-none px-1 py-2 text-left text-sm font-normal"
              >
                <Span className="min-w-0 truncate">{subtask.title}</Span>
                <TaskStatusPill status={subtask.status} />
              </Button>
            ))}
          </Div>
        </Div>
      )}
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.title}
        buttons={buttons}
        statusbar={statusbar}
        chatter={chatter}
      >
        {savedNotice && <Div className="pb-3">{savedNotice}</Div>}
        {sheet}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="gap-3">
      <ProjectsBackButton />
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {savedNotice}
      {sheet}
      {chatter}
    </WidgetShell>
  );
}

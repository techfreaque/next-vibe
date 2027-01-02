"use client";

/** What happened to a task: who did it, when, and whether an agent did. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Markdown } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import {
  RecordChatter,
  type RecordChatterEvent,
} from "next-vibe/unified-ui/templates/record/chatter";
import type { JSX } from "react";

import { ProjectTaskStatus, TaskActivityKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { TaskGetResponseOutput } from "../[taskId]/get/definition";

export type TaskActivity = TaskGetResponseOutput["activities"][number];

/** Label key of each field an edit can change. */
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

export function TaskActivityLog({
  activities,
  locale,
}: {
  activities: readonly TaskActivity[];
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const author = (activity: TaskActivity): string =>
    activity.authorAgent
      ? t("widget.agentAuthor", { name: activity.authorAgent })
      : (activity.authorName ?? t("widget.someone"));
  const events = activities.map((activity): RecordChatterEvent => {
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
  return (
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
  );
}

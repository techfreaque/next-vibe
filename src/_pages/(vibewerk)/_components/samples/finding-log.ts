import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { ProjectTaskStatus, TaskActivityKind } from "@/projects/enum";
import type { TaskActivity } from "@/projects/task/shared/activity-log";

import { sampleCalendar } from "./calendar";
import { companyTexts } from "./company-texts";

/** What an agent is called in the log of the product. */
const AI = "AI";

/** What happened to the finding of the page so far. It is not closed yet. */
export function sampleFindingLog(
  locale: CountryLanguage,
  words: { progress: string; check: string },
): TaskActivity[] {
  const t = companyTexts("security", locale);
  const { day } = sampleCalendar();
  const { CREATED, UPDATED, STATUS, COMMENT } = TaskActivityKind;
  const owner = t("names.weidner");
  const assignee = t("names.aydin");
  const nothing = {
    body: null,
    fromStatus: null,
    toStatus: null,
    changedFields: [],
    authorAgent: null,
  };
  const steps: Omit<TaskActivity, "id">[] = [
    {
      ...nothing,
      kind: CREATED,
      authorName: owner,
      createdAt: `${day(-9)}T09:12:00`,
    },
    {
      ...nothing,
      kind: UPDATED,
      changedFields: ["assigneeEmployeeId", "deadline"],
      authorName: owner,
      createdAt: `${day(-9)}T09:14:00`,
    },
    {
      ...nothing,
      kind: STATUS,
      fromStatus: ProjectTaskStatus.TODO,
      toStatus: ProjectTaskStatus.IN_PROGRESS,
      authorName: assignee,
      createdAt: `${day(-5)}T13:40:00`,
    },
    {
      ...nothing,
      kind: COMMENT,
      body: words.progress,
      authorName: assignee,
      createdAt: `${day(-1)}T15:10:00`,
    },
    {
      ...nothing,
      kind: COMMENT,
      body: words.check,
      authorName: null,
      authorAgent: AI,
      createdAt: `${day(-1)}T23:00:00`,
    },
  ];
  return steps.map((step, index) => ({
    ...step,
    id: `00000000-0000-4000-8000-00000009300${String(index)}`,
  }));
}

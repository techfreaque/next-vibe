import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { EndpointLogger } from "next-vibe/logger/types";
import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import { calculateNextExecutionTime } from "next-vibe/tasks/cron-formatter";
import {
  CronTaskEnabledFilter,
  CronTaskHiddenFilter,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";

import { mkCronTaskRow } from "@/_pages/_components/samples/demo-cron-task";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";

import type { SiteT } from "../i18n";

type ScheduleResponse = (typeof cronTasks.GET)["types"]["ResponseOutput"];

const SAMPLE_USER_ID = "00000000-0000-4000-8000-000000000203";

/** Every day at seven, as the scheduler stores it. */
const EVERY_MORNING = "0 7 * * *";
const TIME_ZONE = "Europe/Berlin";
const DAY_MS = 24 * 60 * 60 * 1000;

export function inWords(locale: CountryLanguage, day: Date): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(day);
}

export const scheduleRequest = {
  enabled: CronTaskEnabledFilter.ALL,
  hidden: CronTaskHiddenFilter.VISIBLE,
  sort: "name_asc",
  limit: "20",
} as const;

export function morningSchedule(
  t: SiteT,
  logger: EndpointLogger,
): ScheduleResponse {
  const now = new Date();
  const sevenAfter = (from: Date): Date =>
    calculateNextExecutionTime(EVERY_MORNING, TIME_ZONE, logger, from) ?? from;
  const last = sevenAfter(new Date(now.getTime() - DAY_MS));
  const next = sevenAfter(now);
  return {
    tasks: [
      {
        ...mkCronTaskRow({
          id: "open-jobs",
          routeId: PROJECTS_TASKS_ALIAS,
          displayName: t("sample.schedule"),
          schedule: EVERY_MORNING,
          category: TaskCategory.SYSTEM,
          lastExecutedAt: last.toISOString(),
          nextExecutionAt: next.toISOString(),
          lastExecutionStatus: CronTaskStatus.COMPLETED,
          lastExecutionError: null,
          executionCount: 8,
          consecutiveFailures: 0,
          errorCount: 0,
        }),
        timezone: TIME_ZONE,
        owner: { type: "user", userId: SAMPLE_USER_ID },
      },
    ],
    totalTasks: 1,
    countsByStatus: {
      all: 1,
      running: 0,
      completed: 1,
      failed: 0,
      pending: 0,
      disabled: 0,
    },
    countsByHidden: { visible: 1, hidden: 0, all: 1 },
  };
}

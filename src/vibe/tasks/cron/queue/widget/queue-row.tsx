import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { History } from "next-vibe/ui/components/icons/History";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { useEffect, useState } from "react";

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import {
  formatRelativeDate,
  toIntlLocale,
} from "../../../../core/i18n/core/language-utils";
import type { EndpointLogger } from "../../../../logger/types";
import { cn } from "../../../../unified-ui/_shared/cn";
import { formatCronScheduleShort } from "../../../cron-formatter";
import { CronTaskStatus, type CronTaskStatusValue } from "../../../enum";
import { scopedTranslation as tasksTranslation } from "../../../i18n";
import type { CronQueueTask } from "../definition";
import type { CronQueueT } from "../i18n";

const statusVariants: Partial<
  Record<typeof CronTaskStatusValue, StatusPillVariant>
> = {
  [CronTaskStatus.RUNNING]: "info",
  [CronTaskStatus.COMPLETED]: "success",
  [CronTaskStatus.FAILED]: "danger",
  [CronTaskStatus.ERROR]: "danger",
  [CronTaskStatus.TIMEOUT]: "warning",
  [CronTaskStatus.PENDING]: "warning",
  [CronTaskStatus.CANCELLED]: "cancelled",
};

function NextRun({
  at,
  locale,
  t,
}: {
  at: string;
  locale: string;
  t: CronQueueT;
}): React.JSX.Element {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return (): void => clearInterval(interval);
  }, []);

  const seconds = Math.trunc((new Date(at).getTime() - now) / 1000);
  const overdue = seconds < 0;
  const magnitude = Math.abs(seconds);
  const [unit, divisor] =
    magnitude < 60
      ? (["second", 1] as const)
      : magnitude < 3600
        ? (["minute", 60] as const)
        : magnitude < 86400
          ? (["hour", 3600] as const)
          : (["day", 86400] as const);
  const amount = Math.trunc(seconds / divisor);
  const text = overdue
    ? t("widget.queue.late", {
        duration: new Intl.NumberFormat(locale, {
          style: "unit",
          unit,
          unitDisplay: "short",
        }).format(-amount),
      })
    : new Intl.RelativeTimeFormat(locale, {
        numeric: unit === "second" ? "auto" : "always",
      }).format(amount, unit);

  return (
    <Span
      className={cn("font-medium tabular-nums", overdue && "text-destructive")}
    >
      {text}
    </Span>
  );
}

export function QueueRow({
  task,
  selected,
  selectionDisabled,
  onToggleSelect,
  onView,
  onEdit,
  onHistory,
  onRun,
  t,
  locale,
  logger,
}: {
  task: CronQueueTask;
  selected: boolean;
  selectionDisabled: boolean;
  onToggleSelect: (id: string) => void;
  onView: (task: CronQueueTask) => void;
  onEdit: (task: CronQueueTask) => void;
  onHistory: (task: CronQueueTask) => void;
  onRun: (task: CronQueueTask) => void;
  t: CronQueueT;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): React.JSX.Element {
  const { t: tTasks } = tasksTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const dates = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "short",
    timeStyle: "short",
  });
  const lastStatus = task.lastExecutionStatus;
  const hasFailures =
    task.consecutiveFailures > 0 ||
    lastStatus === CronTaskStatus.FAILED ||
    lastStatus === CronTaskStatus.ERROR;

  return (
    <Div
      className={cn(
        "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-2 border-b p-3 last:border-b-0 @2xl:grid-cols-[auto_minmax(0,1fr)_minmax(10rem,auto)_auto]",
        selected && "bg-primary/5",
      )}
    >
      <Div className="mt-1 shrink-0">
        <Checkbox
          checked={selected}
          disabled={selectionDisabled}
          onCheckedChange={() => onToggleSelect(task.id)}
          aria-label={t("widget.bulk.selectTask", { name: task.displayName })}
        />
      </Div>
      <Div className="min-w-0">
        <Button
          type="button"
          variant="link"
          className="h-auto min-w-0 max-w-full whitespace-normal p-0 text-left text-sm font-semibold [overflow-wrap:anywhere]"
          onClick={() => onView(task)}
        >
          {task.displayName}
        </Button>
        <Div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <Span>
            {t(
              task.owner.type === "system"
                ? "widget.queue.owner.system"
                : "widget.queue.owner.user",
            )}
          </Span>
          <Span>{tTasks(task.priority)}</Span>
          {task.hidden && (
            <StatusPill
              status={t("widget.queue.hiddenBadge")}
              variant="muted"
            />
          )}
          {hasFailures && (
            <Span className="flex items-center gap-1 text-destructive">
              <AlertTriangle className="h-3 w-3" />
              {task.consecutiveFailures > 0 && task.consecutiveFailures}
            </Span>
          )}
          <Span className="hidden break-all font-mono @xl:inline">
            {task.routeId}
          </Span>
        </Div>
        <Div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <Span>
            {task.schedule === "manual"
              ? t("widget.queue.manual")
              : formatCronScheduleShort(
                  task.schedule,
                  task.timezone ?? "UTC",
                  locale,
                  logger,
                )}
          </Span>
          <Span title={dates.format(new Date(task.createdAt))}>
            {t("widget.queue.created", {
              age: formatRelativeDate(task.createdAt, locale),
            })}
          </Span>
        </Div>
      </Div>

      <Div className="col-start-2 flex min-w-0 flex-col gap-1 text-xs @2xl:col-start-3">
        <Div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Span className="text-muted-foreground">
            {t("widget.queue.nextRun")}
          </Span>
          {task.nextExecutionAt ? (
            <>
              <NextRun at={task.nextExecutionAt} locale={intlLocale} t={t} />
              <Span className="text-muted-foreground">
                {dates.format(new Date(task.nextExecutionAt))}
              </Span>
            </>
          ) : (
            <Span>{t("widget.queue.notScheduled")}</Span>
          )}
        </Div>
        <Div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Span className="text-muted-foreground">
            {t("widget.queue.lastRun")}
          </Span>
          <Span>
            {task.lastExecutedAt
              ? dates.format(new Date(task.lastExecutedAt))
              : t("widget.queue.never")}
          </Span>
          {lastStatus && (
            <StatusPill
              status={tTasks(lastStatus)}
              variant={statusVariants[lastStatus] ?? "muted"}
            />
          )}
          {task.averageExecutionTime !== null && task.lastExecutedAt && (
            <Span className="text-muted-foreground">
              {t("widget.queue.average", {
                duration: new Intl.NumberFormat(intlLocale, {
                  style: "unit",
                  unit: "millisecond",
                  unitDisplay: "short",
                }).format(task.averageExecutionTime),
              })}
            </Span>
          )}
        </Div>
      </Div>

      <Div className="col-start-2 flex flex-wrap items-center gap-1 @2xl:col-start-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0"
          onClick={() => onRun(task)}
          title={t("widget.action.run")}
          aria-label={t("widget.action.run")}
        >
          <Play className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0"
          onClick={() => onHistory(task)}
          title={t("widget.action.history")}
          aria-label={t("widget.action.history")}
        >
          <History className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0"
          onClick={() => onEdit(task)}
          title={t("widget.action.edit")}
          aria-label={t("widget.action.edit")}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </Div>
    </Div>
  );
}

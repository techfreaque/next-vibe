"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "next-vibe/ui/components/accordion";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import {
  type AdminStartView,
  adminStartViewSchema,
  type AdminTask,
} from "./admin-task-types";
import type { HelpT } from "./i18n";

export function AdminTaskHome({
  t,
  view,
  tasks,
  hasCompany,
  onView,
  onTask,
  onBrowse,
  onCreateCompany,
}: {
  t: HelpT;
  view: AdminStartView;
  tasks: readonly AdminTask[];
  hasCompany: boolean;
  onView: (view: AdminStartView) => void;
  onTask: (task: AdminTask) => void;
  onBrowse: () => void;
  onCreateCompany?: () => void;
}): JSX.Element {
  const featuredCount = 4;
  const renderTask = (task: AdminTask, featured: boolean): JSX.Element => {
    const disabled = task.scope === "company" && !hasCompany;
    const description = disabled
      ? t("taskHome.selectCompany")
      : task.description;
    return (
      <Button
        key={task.key}
        type="button"
        variant={featured ? "outline" : "ghost"}
        size="unset"
        disabled={disabled}
        onClick={() => onTask(task)}
        className="h-auto min-h-12 min-w-0 justify-between gap-3 whitespace-normal px-3 py-2.5 text-start disabled:opacity-70 sm:px-4"
      >
        <Span className="flex min-w-0 flex-col gap-1">
          <Span className="break-words text-sm font-medium">{task.title}</Span>
          {description && (
            <Span className="break-words text-xs font-normal text-muted-foreground">
              {description}
            </Span>
          )}
        </Span>
        {!disabled && (
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        )}
      </Button>
    );
  };

  return (
    <Div className="flex min-w-0 flex-col gap-4">
      <Div className="flex flex-col gap-2">
        <H2 className="sr-only">{t("taskHome.startView")}</H2>
        <Div className="flex flex-wrap gap-2">
          {adminStartViewSchema.options.map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={view === option ? "default" : "outline"}
              aria-pressed={view === option}
              className="h-auto min-h-11 max-w-full whitespace-normal text-start"
              onClick={() => onView(option)}
            >
              {t(`taskHome.${option}`)}
            </Button>
          ))}
        </Div>
      </Div>
      <Div className="flex min-w-0 flex-col gap-2">
        <H2 className="border-0 text-base font-semibold">
          {t("taskHome.nextTasks")}
        </H2>
        {!hasCompany && tasks.some(({ scope }) => scope === "company") && (
          <EmptyBlock
            title={t("erp.overview.noCompany")}
            action={
              onCreateCompany
                ? { label: t("erp.createCompany"), onClick: onCreateCompany }
                : { label: t("catalog.browse"), onClick: onBrowse }
            }
          />
        )}
        {tasks.length ? (
          <Div className="grid min-w-0 gap-2 @xl:grid-cols-2">
            {tasks
              .slice(0, featuredCount)
              .map((task) => renderTask(task, true))}
          </Div>
        ) : (
          <EmptyBlock
            title={t("taskHome.noTasks")}
            action={{ label: t("catalog.browse"), onClick: onBrowse }}
          />
        )}
        {tasks.length > featuredCount && (
          <Accordion
            key={view}
            collapsible
            className="min-w-0 rounded-lg border bg-card px-3"
          >
            <AccordionItem value="more-tasks" className="border-0">
              <AccordionTrigger className="min-h-11 text-start">
                {t("taskHome.moreTasks")}
              </AccordionTrigger>
              <AccordionContent>
                <Div className="grid min-w-0 gap-1 @xl:grid-cols-2">
                  {tasks
                    .slice(featuredCount)
                    .map((task) => renderTask(task, false))}
                </Div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </Div>
    </Div>
  );
}

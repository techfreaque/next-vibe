"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "next-vibe/ui/components/accordion";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import type { AdminTask } from "./admin-task-types";

export function AdminTaskHome({
  title,
  tasks,
  onTask,
}: {
  title: string;
  tasks: readonly AdminTask[];
  onTask: (task: AdminTask) => void;
}): JSX.Element | null {
  if (!tasks.length) {
    return null;
  }

  return (
    <Accordion collapsible className="min-w-0 rounded-xl border bg-card px-4">
      <AccordionItem value="today-shortcuts" className="border-0">
        <AccordionTrigger className="min-h-11 text-start">
          {title}
        </AccordionTrigger>
        <AccordionContent>
          <Div className="grid min-w-0 gap-1 sm:grid-cols-2">
            {tasks.map((task) => (
              <Button
                key={task.key}
                type="button"
                variant="ghost"
                className="h-auto min-h-11 min-w-0 justify-between gap-2 whitespace-normal text-start"
                onClick={() => onTask(task)}
              >
                <Span className="min-w-0 break-words">{task.title}</Span>
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              </Button>
            ))}
          </Div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

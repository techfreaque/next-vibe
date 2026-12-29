"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { cn } from "../../_shared/cn";

export interface RecordTrailStep {
  id: string;
  /** What it is, e.g. Quote. */
  kind: string;
  /** Its number or name. */
  name: string;
  detail?: string;
  status?: { label: string; variant: StatusPillVariant };
  /** The record on screen. */
  current?: boolean;
  onClick?: () => void;
}

/** Where a record comes from and what came of it, as one row of jumps. */
export function RecordTrail({
  title,
  steps,
}: {
  title: string;
  steps: readonly RecordTrailStep[];
}): JSX.Element {
  return (
    <Div data-record-trail="" className="flex min-w-0 flex-col gap-2">
      <P className="text-xs font-medium text-muted-foreground">{title}</P>
      <Div className="flex min-w-0 flex-col gap-1 @lg:flex-row @lg:flex-wrap @lg:gap-2">
        {steps.map((step) => {
          const body = (
            <>
              <Span className="shrink-0 text-xs text-muted-foreground @lg:col-start-1 @lg:row-start-1">
                {step.kind}
              </Span>
              <Span className="max-w-full shrink-0 grow font-medium [overflow-wrap:anywhere] @lg:col-start-1 @lg:row-start-2">
                {step.name}
              </Span>
              {step.detail && (
                <Span className="shrink-0 tabular-nums text-muted-foreground @lg:col-start-2 @lg:row-start-2 @lg:justify-self-end">
                  {step.detail}
                </Span>
              )}
              {step.status && (
                <Span className="ml-auto shrink-0 @lg:col-start-2 @lg:row-start-1 @lg:justify-self-end">
                  <StatusPill
                    status={step.status.label}
                    variant={step.status.variant}
                  />
                </Span>
              )}
            </>
          );
          // One line per step on a phone, a tile with two lines beside others.
          const className = cn(
            "flex h-auto min-h-9 min-w-0 flex-wrap items-center justify-start gap-x-2 gap-y-1 rounded-lg border px-3 py-1.5 text-start text-sm font-normal whitespace-normal @lg:grid @lg:min-w-44 @lg:max-w-72 @lg:grid-cols-[1fr_auto] @lg:grid-rows-[1.5rem_auto] @lg:gap-x-3 @lg:py-2",
            step.current && "border-primary bg-primary/5",
          );
          return step.onClick && !step.current ? (
            <Button
              key={step.id}
              type="button"
              variant="outline"
              size="unset"
              className={className}
              onClick={step.onClick}
            >
              {body}
            </Button>
          ) : (
            <Div
              key={step.id}
              aria-current={step.current ? "page" : undefined}
              className={className}
            >
              {body}
            </Div>
          );
        })}
      </Div>
    </Div>
  );
}

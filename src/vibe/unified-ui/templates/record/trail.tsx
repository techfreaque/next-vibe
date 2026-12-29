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
      <Div className="flex min-w-0 flex-col gap-2 @lg:flex-row @lg:flex-wrap">
        {steps.map((step) => {
          const body = (
            <>
              <Span className="flex w-full min-w-0 items-center justify-between gap-2 text-xs text-muted-foreground">
                {step.kind}
                {step.status && (
                  <StatusPill
                    status={step.status.label}
                    variant={step.status.variant}
                  />
                )}
              </Span>
              <Span className="flex w-full min-w-0 flex-wrap items-baseline justify-between gap-x-3 text-sm">
                <Span className="font-medium [overflow-wrap:anywhere]">
                  {step.name}
                </Span>
                {step.detail && (
                  <Span className="tabular-nums text-muted-foreground">
                    {step.detail}
                  </Span>
                )}
              </Span>
            </>
          );
          const className = cn(
            "flex h-auto min-w-0 flex-col items-start gap-1 rounded-lg border px-3 py-2 text-start font-normal whitespace-normal @lg:min-w-44 @lg:max-w-72",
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

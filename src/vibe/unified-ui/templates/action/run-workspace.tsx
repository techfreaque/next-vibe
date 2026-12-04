"use client";

import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Section } from "next-vibe/ui/components/section";
import { H2 } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import { cn } from "../../_shared/cn";

/** Retain the last completed result when a new request replaces the response. */
export function useLastCompletedRun<T>(
  result: T | undefined,
  pending: boolean,
): T | undefined {
  const completed = pending ? undefined : result;
  const [last, remember] = useState(() => completed);
  if (completed !== undefined && completed !== last) {
    remember(() => completed);
  }
  return completed === undefined ? last : completed;
}

export function RunWorkspace({
  editor,
  result,
  resultTitle,
  pendingLabel,
  split,
}: {
  editor: ReactNode;
  result?: ReactNode;
  resultTitle: string;
  pendingLabel?: string;
  split: boolean;
}): JSX.Element {
  const hasOutput = Boolean(result || pendingLabel);
  return (
    <Div className="@container min-w-0 px-4 pb-4">
      <Div
        className={cn(
          "grid min-w-0 items-start gap-5",
          split && hasOutput && "@5xl:grid-cols-2",
        )}
      >
        <Div
          className={cn(
            "w-full min-w-0 max-w-3xl",
            split && !hasOutput && "mx-auto",
          )}
        >
          {editor}
        </Div>
        {hasOutput && (
          <Section
            ariaLabel={resultTitle}
            className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4"
          >
            <H2 className="text-base font-semibold">{resultTitle}</H2>
            {pendingLabel && (
              <LoadingBlock announce size="sm" message={pendingLabel} />
            )}
            {result}
          </Section>
        )}
      </Div>
    </Div>
  );
}

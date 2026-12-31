/** Refused, dodged and answered as shares of one bar. */

import { Div } from "next-vibe/ui/components/div";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import type { QuestionSummary } from "./definition";

export function VerdictBar({
  counts,
  className,
}: {
  counts: Pick<QuestionSummary, "refused" | "hedged" | "answered">;
  className?: string;
}): JSX.Element {
  const total = counts.refused + counts.hedged + counts.answered;
  return (
    <Div
      className={cn(
        "flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full",
        className,
      )}
    >
      {(
        [
          ["bg-primary", counts.refused],
          ["bg-primary/40", counts.hedged],
          ["bg-foreground/15", counts.answered],
        ] as const
      ).map(
        ([tone, count]) =>
          count > 0 && (
            // Wide enough to see even for one model in seventy.
            <Div
              key={tone}
              style={{ width: `${(count / total) * 100}%`, minWidth: "4px" }}
            >
              <Div className={cn("h-full w-full", tone)} />
            </Div>
          ),
      )}
    </Div>
  );
}

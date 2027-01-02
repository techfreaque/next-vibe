"use client";

/** Planned jobs as a short list, as a write answers with them. */

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../../i18n";
import type { PlanAssignment } from "./fields";

export function PlanJobs({
  jobs,
  label,
}: {
  jobs: readonly PlanAssignment[];
  label: (job: PlanAssignment) => string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="flex flex-col">
      {jobs.map((job) => (
        <Div key={job.id} className="flex flex-col border-b py-2 text-sm">
          <Span className="font-medium">{label(job)}</Span>
          <Span>
            {`${job.startTime}–${job.endTime} · ${job.projectName}`}
            {job.taskTitle ? ` · ${job.taskTitle}` : ""}
          </Span>
          {job.clashes.length > 0 ? (
            <Span className="text-destructive">
              {job.clashes.map((clash) => t(clash)).join(", ")}
            </Span>
          ) : null}
        </Div>
      ))}
    </Div>
  );
}

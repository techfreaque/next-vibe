"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import type { AppKey, Screen } from "../app-facts";
import type { Field } from "../fields";
import type { SampleJob } from "./jobs";

export { resetSampleCompany, useSampleRecords } from "./open-companies";

/**
 * A job, or an app to use freely: its first screen, unless another is named, or
 * a record of that screen.
 */
export type SampleStart =
  | { job: SampleJob }
  | { app: AppKey; screen?: Screen; record?: string };

export interface SampleStageProps {
  locale: CountryLanguage;
  company?: Field;
  start: SampleStart;
  /** The app's own button worked and the app shows the new state. Once per job. */
  onDone?: (job: SampleJob) => void;
  /** The size comes from the page: the stage fills it and scrolls inside. */
  className?: string;
}

const SampleStageContent = lazy(() => import("./content"));

/** Loads the program before the visitor lets go of the note. */
export function preloadSampleStage(): void {
  void import("./content").catch(() => undefined);
}

/** The program itself, working on the records of the sample company. */
export function SampleStage({
  className,
  company = "trade",
  ...props
}: SampleStageProps): JSX.Element {
  return (
    <Div
      data-sample-stage=""
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain bg-background text-foreground",
        // Letters for the keyboard puzzle somebody who tries it for a minute.
        "[&_kbd]:hidden",
        // The title stands on the same line as the page below it.
        "lg:[&_[data-control-panel]]:px-4",
        // What finishes the job is in view from the start, however long the form.
        "[&_[data-form-actions]]:sticky [&_[data-form-actions]]:bottom-0 [&_[data-form-actions]]:z-10 [&_[data-form-actions]]:bg-card",
        className,
      )}
    >
      <Suspense fallback={<LoadingBlock className="h-full" />}>
        <SampleStageContent company={company} {...props} />
      </Suspense>
    </Div>
  );
}

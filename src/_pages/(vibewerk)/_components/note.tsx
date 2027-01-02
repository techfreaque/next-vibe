"use client";

import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { preloadSampleStage } from "./sample-company/stage";
import { appTone, type SiteApp } from "./site-app";
import { SiteTile } from "./site-tile";

/** The paper every note is made of. */
export const PAPER = cn(
  "group relative flex min-w-0 flex-col overflow-hidden rounded-sm text-left text-[#191b1c] outline-offset-4 focus-visible:outline-3 focus-visible:outline-white",
  "shadow-[0_1px_2px_rgb(0_0_0/0.25),0_18px_30px_-12px_rgb(0_0_0/0.55)] transition-transform duration-200 hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
);

/** The hand every note is written in. */
export const WORDS =
  "font-bold tracking-[-0.02em] text-balance [overflow-wrap:anywhere] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/** What stands on a note, and the colour of the app that settles it. */
export function NoteFace({
  app,
  foot,
  children,
}: {
  app: SiteApp;
  /** What to do with the note. Without it a wide note names its app. */
  foot?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <>
      <Span
        aria-hidden={true}
        className={cn("h-2 shrink-0 lg:h-3", appTone(app.key))}
      />
      <Div
        onMouseEnter={preloadSampleStage}
        onTouchStart={preloadSampleStage}
        className="flex flex-1 items-center gap-4 p-4 sm:min-h-44 sm:flex-col sm:items-start sm:p-5 lg:min-h-[16rem] 2xl:min-h-[19rem] 2xl:p-6"
      >
        <Div className="sm:hidden">
          <SiteTile app={app} />
        </Div>
        <Span
          className={cn(
            WORDS,
            "flex-1 text-xl leading-tight sm:text-2xl lg:text-[1.7rem] lg:leading-[1.08] 2xl:text-[2rem]",
          )}
        >
          {children}
          {foot && (
            <Span className="mt-1.5 block text-base font-semibold tracking-normal [font-family:var(--font-sans)] sm:hidden">
              {foot}
            </Span>
          )}
        </Span>
        <ArrowRight className="size-6 shrink-0 sm:hidden" />
        <Span className="hidden w-full items-center gap-3 text-base font-semibold sm:flex">
          <SiteTile app={app} />
          <Span className="min-w-0 flex-1 leading-tight hyphens-auto">
            {foot ?? app.name}
          </Span>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </Span>
      </Div>
    </>
  );
}

/** The place of a finished note: no paper, only what came of it. */
export function Done({
  id,
  app,
  children,
}: {
  id: string;
  app: SiteApp;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-h-24 items-center gap-4 p-3 text-white sm:flex-col sm:justify-start sm:gap-5 sm:p-2 sm:text-center lg:pt-16 2xl:pt-20">
      <Div id={id} className="shrink-0">
        <SiteTile app={app} size="large" />
      </Div>
      <Span
        className={cn(WORDS, "text-xl leading-tight lg:text-2xl 2xl:text-3xl")}
      >
        {children}
      </Span>
    </Div>
  );
}

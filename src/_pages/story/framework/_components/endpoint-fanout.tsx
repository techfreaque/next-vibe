/**
 * Hero visual of the developer page: a real slice of src/contact/definition.ts
 * and the surfaces `vibe gen` builds from it, each with its real call.
 * Server-rendered, no client JS.
 */

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StaticCode } from "next-vibe/ui/components/static-code";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import type { JSX } from "react";

export interface FanoutSurface {
  key: string;
  icon: IconComponent;
  title: string;
  /** Code sample (monospace) or a short translated note. */
  detail: string;
  mono: boolean;
}

export function EndpointFanout({
  code,
  filename,
  genLabel,
  genNote,
  surfaces,
  more,
}: {
  more: { label: string; items: readonly string[] };
  code: string;
  filename: string;
  genLabel: string;
  genNote: string;
  surfaces: readonly FanoutSurface[];
}): JSX.Element {
  return (
    <Div className="relative min-w-0">
      <Div
        aria-hidden
        className="pointer-events-none absolute -inset-x-8 -top-10 bottom-0 rounded-full bg-primary/15 blur-3xl dark:bg-primary/25"
      />
      <Div className="vibe-static-code relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl ring-1 shadow-primary/10 ring-white/5 dark:border-primary/40 dark:bg-[#0a1020] dark:shadow-primary/30 dark:ring-primary/20">
        <Div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5">
          <Span className="size-2.5 rounded-full bg-slate-700" />
          <Span className="size-2.5 rounded-full bg-slate-700" />
          <Span className="size-2.5 rounded-full bg-slate-700" />
          <Span className="ml-2 truncate font-mono text-xs text-slate-400">
            {filename}
          </Span>
        </Div>
        <Div className="relative">
          <StaticCode code={code} language="typescript" />
          <Span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-slate-950 to-transparent sm:hidden dark:from-[#0a1020]"
          />
        </Div>
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800 bg-slate-900/80 px-4 py-2.5 font-mono text-xs">
          <Span className="text-emerald-400">{genLabel}</Span>
          <Span className="text-slate-400">{genNote}</Span>
        </Div>
      </Div>
      <Div className="relative mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {surfaces.map(({ key, icon: Icon, title, detail, mono }) => (
          <Div
            key={key}
            className="min-w-0 rounded-lg border border-border bg-card/95 px-3 py-2.5 shadow-xs backdrop-blur"
          >
            <Div className="flex items-center gap-2">
              <Icon className="size-3.5 shrink-0 text-primary" />
              <Span className="truncate text-xs font-semibold text-foreground">
                {title}
              </Span>
            </Div>
            <Span
              className={
                mono
                  ? "mt-1 block font-mono text-[11px] break-words text-muted-foreground"
                  : "mt-1 block text-xs text-muted-foreground"
              }
            >
              {detail}
            </Span>
          </Div>
        ))}
      </Div>
      <Div className="relative mt-2.5 flex flex-wrap items-center gap-1.5">
        <Span className="mr-0.5 text-xs font-medium text-muted-foreground">
          {more.label}
        </Span>
        {more.items.map((item) => (
          <Span
            key={item}
            className="rounded-md border border-border bg-card/95 px-2 py-0.5 text-xs text-foreground/80"
          >
            {item}
          </Span>
        ))}
      </Div>
    </Div>
  );
}

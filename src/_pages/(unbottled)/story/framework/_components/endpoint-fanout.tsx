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
  phoneCode,
  filename,
  genLabel,
  genNote,
  surfaces,
  more,
}: {
  more: { label: string; items: readonly string[] };
  code: string;
  phoneCode: string;
  filename: string;
  genLabel: string;
  genNote: string;
  surfaces: readonly FanoutSurface[];
}): JSX.Element {
  return (
    <Div className="relative flex min-w-0 flex-col gap-3">
      <Div className="vibe-static-code hidden overflow-hidden sm:block rounded-xl border border-slate-800 bg-slate-950 shadow-sm [&_.token.comment]:text-slate-400!">
        <Div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5">
          <Span className="font-mono text-xs text-slate-300">{filename}</Span>
        </Div>
        <StaticCode code={code} language="typescript" />
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-800 bg-slate-900/80 px-4 py-2.5 font-mono text-xs">
          <Span className="text-slate-100">{genLabel}</Span>
          <Span className="text-slate-400">{genNote}</Span>
        </Div>
      </Div>
      <Div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 sm:hidden [&_.token.comment]:text-slate-400!">
        <Div className="border-b border-slate-800 bg-slate-900 px-4 py-2 font-mono text-xs text-slate-300">
          {filename}
        </Div>
        <StaticCode code={phoneCode} language="typescript" />
      </Div>
      <Div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
        {surfaces.map(({ key, icon: Icon, title, detail, mono }) => (
          <Div key={key} className="min-w-0 bg-card px-3 py-2.5">
            <Div className="flex items-center gap-2">
              <Icon className="size-3.5 shrink-0 text-primary" />
              <Span className="text-xs font-semibold text-foreground">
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
      <Div className="flex flex-wrap items-center gap-1.5">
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

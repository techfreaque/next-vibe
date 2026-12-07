import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";

interface RecordTimelineEvent {
  id: string;
  label: string;
  date: string;
  detail?: string;
}

export function RecordTimeline({
  title,
  events,
  footer,
}: {
  title: string;
  events: readonly RecordTimelineEvent[];
  footer?: ReactNode;
}): JSX.Element | null {
  return events.length > 0 ? (
    <SectionGroup title={title}>
      <Ol className="ms-1.5 border-s border-border">
        {events.map(({ id, label, date, detail }) => (
          <Li key={id} className="relative pb-4 ps-5 last:pb-0">
            <Span
              aria-hidden="true"
              className="absolute -start-[5px] top-1.5 size-2.5 rounded-full border border-primary/60 bg-card"
            />
            <Div className="flex min-w-0 flex-col gap-0.5">
              <Span className="text-xs tabular-nums text-muted-foreground">
                {date}
              </Span>
              <Span className="text-sm font-medium">{label}</Span>
              {detail && (
                <Span className="text-xs text-muted-foreground">{detail}</Span>
              )}
            </Div>
          </Li>
        ))}
      </Ol>
      {footer && (
        <Div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
          {footer}
        </Div>
      )}
    </SectionGroup>
  ) : null;
}

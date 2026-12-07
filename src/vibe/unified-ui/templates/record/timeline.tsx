import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { useRecordPage } from "./page-context";

interface RecordTimelineEvent {
  id: string;
  label: string;
  date: string;
}

export function RecordTimeline({
  title,
  events,
}: {
  title: string;
  events: readonly RecordTimelineEvent[];
}): JSX.Element | null {
  const inTools = useRecordPage();
  return events.length > 0 ? (
    <SectionGroup title={title}>
      {inTools ? (
        <Ol className="ms-1.5 border-s border-border">
          {events.map(({ id, label, date }) => (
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
              </Div>
            </Li>
          ))}
        </Ol>
      ) : (
        <DetailGrid columns={2}>
          {events.map(({ id, label, date }) => (
            <DetailField key={id} label={label} value={date} />
          ))}
        </DetailGrid>
      )}
    </SectionGroup>
  ) : null;
}

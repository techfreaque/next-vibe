"use client";

import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { Fragment, type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { cn } from "../../_shared/cn";
import { formatDocDate } from "../../_shared/format-money";
import { scopedTranslation } from "./i18n";

export interface RecordChatterEvent {
  id: string;
  date: Date;
  label: string;
  detail?: string;
  tone?: "default" | "success" | "warning" | "danger";
  /** The event has a day but no known time of day. */
  dateOnly?: boolean;
  /** Identical consecutive events folded into one line. */
  count?: number;
  /** Rich body below the line, e.g. a rendered comment. Never folded. */
  content?: ReactNode;
}

export interface RecordChatterPlanned {
  id: string;
  label: string;
  detail?: string;
  action?: ReactNode;
}

const toneDot = {
  default: "bg-muted-foreground/50",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
} satisfies Record<NonNullable<RecordChatterEvent["tone"]>, string>;

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/**
 * Newest first. An event without a time of day comes right after the events of
 * its day that its caller lists before it: an invoice is issued after it was
 * created, not at midnight.
 */
function inOrder(events: readonly RecordChatterEvent[]): RecordChatterEvent[] {
  return events
    .map((event, index) => ({
      event,
      time: event.dateOnly
        ? Math.max(
            event.date.getTime(),
            ...events
              .slice(0, index)
              .filter(
                ({ date, dateOnly }) =>
                  !dateOnly && dayKey(date) === dayKey(event.date),
              )
              .map(({ date }) => date.getTime() + 1),
          )
        : event.date.getTime(),
    }))
    .toSorted((left, right) => right.time - left.time)
    .map(({ event }) => event);
}

/** Group events by calendar day, newest first. */
export function chatterDays(
  events: readonly RecordChatterEvent[],
): { key: string; date: Date; events: RecordChatterEvent[] }[] {
  const sorted = inOrder(
    events.filter((event) => !Number.isNaN(event.date.getTime())),
  );
  const days = new Map<
    string,
    { key: string; date: Date; events: RecordChatterEvent[] }
  >();
  for (const event of sorted) {
    const key = dayKey(event.date);
    const day = days.get(key);
    const last = day?.events.at(-1);
    if (
      day &&
      last &&
      !last.content &&
      !event.content &&
      last.label === event.label &&
      last.detail === event.detail &&
      last.tone === event.tone
    ) {
      day.events[day.events.length - 1] = {
        ...last,
        count: (last.count ?? 1) + (event.count ?? 1),
      };
    } else if (day) {
      day.events.push(event);
    } else {
      days.set(key, { key, date: event.date, events: [event] });
    }
  }
  return [...days.values()];
}

/**
 * Odoo's chatter: planned activities on top, then the record's history,
 * newest first with a separator per day. Beside the sheet on wide screens,
 * below it on narrow ones.
 */
export function RecordChatter({
  locale,
  title,
  events,
  planned = [],
  empty,
  className,
}: {
  locale: CountryLanguage;
  title?: string;
  events: readonly RecordChatterEvent[];
  planned?: readonly RecordChatterPlanned[];
  empty?: ReactNode;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const intl = toIntlLocale(locale);
  const time = new Intl.DateTimeFormat(intl, { timeStyle: "short" });
  const number = new Intl.NumberFormat(intl);
  // Captured once per mount so render stays pure.
  const [now] = useState(() => Date.now());
  const today = dayKey(new Date(now));
  const yesterday = dayKey(new Date(now - 86_400_000));
  const days = chatterDays(events);
  const heading = title ?? t("activity");
  return (
    <Section
      ariaLabel={heading}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      data-record-chatter=""
    >
      <H2 className="border-b pb-2 text-sm font-semibold">{heading}</H2>
      {planned.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-2">
          <P className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t("planned")}
          </P>
          {planned.map((item) => (
            <Div
              key={item.id}
              className="flex min-w-0 flex-col gap-1 rounded-md border border-warning/40 bg-warning/5 px-3 py-2"
            >
              <Span className="text-sm font-medium">{item.label}</Span>
              {item.detail && (
                <Span className="text-xs text-muted-foreground">
                  {item.detail}
                </Span>
              )}
              {item.action}
            </Div>
          ))}
        </Div>
      )}
      {days.length === 0 ? (
        (empty ?? (
          <P className="text-sm text-muted-foreground">{t("noActivity")}</P>
        ))
      ) : (
        <Ol className="flex min-w-0 flex-col">
          {days.map((group) => {
            const key = dayKey(group.date);
            const label =
              key === today
                ? t("today")
                : key === yesterday
                  ? t("yesterday")
                  : formatDocDate(group.date, locale);
            return (
              <Fragment key={group.key}>
                <Li
                  aria-hidden="true"
                  className="my-2 flex flex-row items-center gap-3 text-xs text-muted-foreground first:mt-0"
                >
                  <Span className="h-px flex-1 bg-border" />
                  <Span className="tabular-nums">{label}</Span>
                  <Span className="h-px flex-1 bg-border" />
                </Li>
                {group.events.map((event) => (
                  <Li
                    key={event.id}
                    className="flex min-w-0 flex-row gap-3 py-1.5"
                  >
                    <Span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        toneDot[event.tone ?? "default"],
                      )}
                    />
                    <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <Div className="flex min-w-0 flex-row flex-wrap items-baseline justify-between gap-x-2">
                        <Span className="text-sm font-medium">
                          {event.label}
                          {event.count !== undefined && event.count > 1 && (
                            <Span className="ms-1.5 rounded bg-muted px-1.5 text-xs font-normal tabular-nums text-muted-foreground">
                              {number.format(event.count)}
                            </Span>
                          )}
                        </Span>
                        <Span className="text-xs whitespace-nowrap tabular-nums text-muted-foreground">
                          <Span className="sr-only">{label} </Span>
                          {!event.dateOnly && time.format(event.date)}
                        </Span>
                      </Div>
                      {event.detail && (
                        <Span className="text-xs break-all text-muted-foreground">
                          {event.detail}
                        </Span>
                      )}
                      {event.content && (
                        <Div className="mt-1 min-w-0 rounded-md bg-muted/40 px-3 py-2 text-sm">
                          {event.content}
                        </Div>
                      )}
                    </Div>
                  </Li>
                ))}
              </Fragment>
            );
          })}
        </Ol>
      )}
    </Section>
  );
}

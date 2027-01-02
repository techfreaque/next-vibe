"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../industries/i18n";
import { companySamples } from "./samples/app-samples";
import { sampleCalendar } from "./samples/calendar";

const MONTHS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;
const NAME =
  "font-bold [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/** Names on the left, a year on the right. Both parts of every row line up. */
const ROW =
  "grid gap-x-10 gap-y-3 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]";

/**
 * The contracts of the office on one year: how long each runs, and the last
 * day to get out of it. The dates are those of its contract list.
 */
export function LastDays({ locale }: { locale: CountryLanguage }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { today } = sampleCalendar();
  const [year = 0, thisMonth = 1] = today.split("-").map(Number);
  const from = Date.UTC(year, thisMonth - 1, 1);
  const to = Date.UTC(year, thisMonth - 1 + MONTHS, 1);
  const at = (day: string): string => {
    const share = (Date.parse(day) + DAY_MS / 2 - from) / (to - from);
    return `${(Math.min(Math.max(share, 0), 1) * 100).toFixed(2)}%`;
  };
  const format = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
    new Intl.DateTimeFormat(toIntlLocale(locale), {
      ...options,
      timeZone: "UTC",
    });
  const inWords = format({ day: "numeric", month: "long" });
  const month = format({ month: "short" });
  const left = new Intl.RelativeTimeFormat(toIntlLocale(locale));
  const contracts = companySamples("office", locale)
    .contracts.contracts.flatMap(({ noticeDeadline, endDate, ...contract }) =>
      noticeDeadline && endDate
        ? [{ ...contract, noticeDeadline, endDate }]
        : [],
    )
    .toSorted((a, b) => a.noticeDeadline.localeCompare(b.noticeDeadline));
  return (
    <Div className="rounded-3xl bg-card p-5 sm:p-8 xl:p-12">
      <Div className={cn(ROW, "max-md:hidden")}>
        <Span />
        <Div aria-hidden={true} className="grid grid-cols-12">
          {[...Array(MONTHS).keys()].map((index) => (
            <Span
              key={index}
              className="border-l border-border pb-3 pl-2 text-base text-muted-foreground"
            >
              {month.format(Date.UTC(year, thisMonth - 1 + index))}
            </Span>
          ))}
        </Div>
      </Div>
      <Ol>
        {contracts.map(
          ({
            id,
            title,
            partnerName,
            noticeDeadline,
            endDate,
            daysToNotice,
          }) => (
            <Li
              key={id}
              className={cn(
                ROW,
                "items-center border-t border-border py-5 max-md:first:border-t-0 xl:py-7",
              )}
            >
              <Div>
                <P className={cn(NAME, "text-xl leading-tight xl:text-2xl")}>
                  {title}
                </P>
                <P className="mt-1 text-base text-muted-foreground">
                  {partnerName}
                </P>
              </Div>
              <Div>
                <P className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 md:text-lg">
                  <Span className="font-semibold text-primary">
                    {t("own.office.by", {
                      date: inWords.format(Date.parse(noticeDeadline)),
                    })}
                  </Span>
                  <Span className="text-muted-foreground md:text-base">
                    {left.format(daysToNotice ?? 0, "day")}
                  </Span>
                </P>
                <Div
                  aria-hidden={true}
                  className="relative h-3 rounded-full bg-muted"
                >
                  <Div
                    style={{
                      position: "absolute",
                      left: at(today),
                      width: `calc(${at(endDate)} - ${at(today)})`,
                    }}
                  >
                    <Div className="h-3 rounded-full bg-primary/30" />
                  </Div>
                  <Div
                    style={{ position: "absolute", left: at(noticeDeadline) }}
                  >
                    <Div className="-mt-1.5 -ml-3 size-6 rounded-full border-4 border-card bg-primary" />
                  </Div>
                </Div>
              </Div>
            </Li>
          ),
        )}
      </Ol>
    </Div>
  );
}

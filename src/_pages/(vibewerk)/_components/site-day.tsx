"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  clockParts,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Li } from "next-vibe/ui/components/li";
import { Ol } from "next-vibe/ui/components/ol";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";
import { useMemo } from "react";

import { DemoContext } from "@/_pages/_components/samples/demo-context";
import { workingTimeRules } from "@/hr/shared/country-rules";
import {
  clockTime,
  hoursFromMinutes,
  workedMinutes,
} from "@/hr/shared/working-time";
import weekPlan from "@/projects/plan/week/definition";
import { WeekPlanWidget } from "@/projects/plan/week/widget";

import { scopedTranslation as siteTranslation } from "../i18n";
import { scopedTranslation } from "../industries/i18n";
import { AppWindow } from "./app-window";
import { companyTexts } from "./samples/company-texts";
import { samplePlace } from "./samples/place";
import { sampleWeek, SITE_DAY } from "./samples/site-week";
import type { SiteApp } from "./site-app";

const DISPLAY =
  "font-bold [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/** The hours that follow from the day, as the product works them out. */
function workedHours(): number {
  const startTime = clockTime(SITE_DAY.start);
  const endTime = clockTime(SITE_DAY.end);
  return startTime && endTime
    ? hoursFromMinutes(
        workedMinutes({
          startTime,
          endTime,
          breakMinutes: SITE_DAY.breakMinutes,
        }),
      )
    : 0;
}

/** The week as it is planned, then one day of it from the van to the office. */
export function SiteDay({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: siteT } = siteTranslation.scopedT(locale);
  const names = companyTexts("trade", locale);
  const app = apps.find(({ key }) => key === "projects");
  const week = useMemo(() => sampleWeek(locale), [locale]);
  const clock = (time: string): string =>
    new Intl.DateTimeFormat(toIntlLocale(locale), {
      ...clockParts(locale),
      timeZone: "UTC",
    }).format(new Date(`2027-01-04T${time}:00Z`));
  // Only some countries say when a break is due. Elsewhere the day ends with its bill.
  const pause = workingTimeRules({
    country: samplePlace(locale).country,
    region: null,
  })?.breaks[0];
  const moments = [
    {
      when: t("own.trade.plan.when"),
      title: t("own.trade.plan.title"),
      text: t("own.trade.plan.text"),
    },
    {
      when: clock(SITE_DAY.start),
      title: t("own.trade.start.title", { name: names("names.aydin") }),
      text: t("own.trade.start.text", {
        customer: names("names.lindner"),
        until: clock(SITE_DAY.end),
      }),
    },
    {
      when: clock(SITE_DAY.end),
      title: t("own.trade.end.title"),
      text: t("own.trade.end.text", { hours: workedHours() }),
    },
    pause
      ? {
          when: t("own.trade.office"),
          title: t("own.trade.pause.title"),
          text: t("own.trade.pause.text", {
            hours: pause.hours,
            minutes: pause.minutes,
          }),
        }
      : {
          when: t("own.trade.office"),
          title: t("own.trade.open.title"),
          text: t("own.trade.open.text"),
        },
  ];
  return (
    <>
      {app && (
        <AppWindow app={app} note={siteT("sample.note")}>
          <DemoContext endpoint={weekPlan.GET} data={week} locale={locale}>
            <WeekPlanWidget field={weekPlan.GET.fields} />
          </DemoContext>
        </AppWindow>
      )}
      <Ol className="mt-8 grid gap-x-8 md:grid-cols-2 md:gap-y-10 xl:mt-14 xl:grid-cols-4">
        {moments.map(({ when, title, text }) => (
          <Li
            key={title}
            className="border-t-2 border-primary pt-4 pb-7 md:pb-0"
          >
            <P className={`${DISPLAY} text-3xl tracking-tight text-primary`}>
              {when}
            </P>
            <P className={`${DISPLAY} mt-3 text-xl leading-tight xl:text-2xl`}>
              {title}
            </P>
            <P className="mt-2 text-lg leading-relaxed text-pretty">{text}</P>
          </Li>
        ))}
      </Ol>
    </>
  );
}

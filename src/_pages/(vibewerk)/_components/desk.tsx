"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { appTileTone } from "next-vibe/help-tool/shell/app-tones";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { DeskWindow, type Place, placeOf } from "./desk-window";
import type { Field } from "./fields";
import { YOURS_ID } from "./frame";
import { JOB_APPS, type SampleJob } from "./sample-company/jobs";
import { preloadSampleStage, resetSampleCompany } from "./sample-company/stage";
import { pickApps, type SiteApp } from "./site-app";

/** What lies on the desk of each company, in the order of its day. */
const NOTES = {
  trade: ["reminder", "payment", "cable", "leave"],
  townHall: ["quoteToInvoice", "payment", "cable", "leave"],
  office: ["reminder", "quoteToInvoice", "cable", "leave"],
  security: ["quoteToInvoice", "payment", "cable", "leave"],
} as const satisfies Record<Field, readonly SampleJob[]>;

/** No note lies straight. In the order of the notes, the yellow one last. */
const LIE = [
  "-rotate-[1.2deg] lg:-rotate-3 lg:translate-y-2",
  "rotate-[1.4deg] translate-x-1 lg:translate-x-0 lg:rotate-2 lg:-translate-y-3",
  "-rotate-[0.6deg] -translate-x-1 lg:translate-x-0 lg:-rotate-1 lg:translate-y-4",
  "rotate-[1.6deg] lg:rotate-3 lg:-translate-y-1",
  "-rotate-[1.3deg] lg:-rotate-2 lg:translate-y-3",
] as const;

const PAPER = cn(
  "group relative flex min-w-0 flex-col overflow-hidden rounded-sm text-left text-[#191b1c] outline-offset-4 focus-visible:outline-3 focus-visible:outline-white",
  "shadow-[0_1px_2px_rgb(0_0_0/0.25),0_18px_30px_-12px_rgb(0_0_0/0.55)] transition-transform duration-200 hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
);

const WORDS =
  "font-bold tracking-[-0.02em] text-balance [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

const YOURS_NOTE_ID = "note-yours";
/** The closing window gives the focus back first. */
const FOCUS_AFTER_MS = 60;

const noteId = (note: SampleJob): string => `note-${note}`;
/** The icon that stays where a note lay. */
const doneId = (note: SampleJob): string => `done-${note}`;
/** The last finished note has its moment before the empty desk. */
const LAST_MS = 1800;

/**
 * The evening of a company: every note opens the real app, its own
 * button finishes the job, and the note is gone. Without a script a note leads
 * to the page of its app.
 */
export function Desk({
  locale,
  apps,
  company = "trade",
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  company?: Field;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const notes = deskNotes(locale, company);
  const jobs = notes.map(({ job }) => job);
  const [done, setDone] = useState<readonly SampleJob[]>([]);
  const [open, setOpen] = useState<{ note: SampleJob; from: Place }>();
  const left = jobs.length - done.length;
  const [clear, setClear] = useState(false);
  const openApp = open && apps.find(({ key }) => key === JOB_APPS[open.note]);

  const pick = (note: SampleJob): void => {
    const from = placeOf(noteId(note));
    if (from) {
      setOpen({ note, from });
    }
  };
  /** The key that opened the note goes on with the next one. */
  const close = (note: SampleJob, finished: boolean): void => {
    setOpen(undefined);
    const next = finished
      ? jobs.find((other) => other !== note && !done.includes(other))
      : note;
    setTimeout(
      () =>
        getElementById(next ? noteId(next) : YOURS_NOTE_ID)
          ?.querySelector("a")
          ?.focus({ preventScroll: true }),
      FOCUS_AFTER_MS,
    );
  };
  useEffect(() => {
    if (left > 0) {
      return undefined;
    }
    const timer = setTimeout(() => setClear(true), LAST_MS);
    return (): void => clearTimeout(timer);
  }, [left]);
  const startAgain = (): void => {
    resetSampleCompany(company);
    setDone([]);
    setClear(false);
  };

  return (
    <>
      <Div className="mx-auto grid max-w-[88rem] gap-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-5 lg:gap-5 2xl:gap-7">
        {clear && (
          <Div className="flex flex-col justify-center py-4 text-center text-white sm:col-span-2 lg:col-span-4 lg:text-left">
            <P
              className={cn(
                WORDS,
                "text-5xl leading-none sm:text-6xl xl:text-8xl",
              )}
            >
              {t("desk.clear")}
            </P>
            <P className="mt-3 text-xl text-white/90 xl:mt-5 xl:text-3xl">
              {t("desk.evening")}
            </P>
            <Div className="mt-5 flex flex-wrap justify-center gap-3 lg:justify-start xl:mt-8">
              {pickApps(
                apps,
                jobs.map((job) => JOB_APPS[job]),
              ).map((app) => (
                <AppTile key={app.key} app={app} />
              ))}
            </Div>
          </Div>
        )}
        {!clear &&
          notes.map(({ job: note, text, done: result }, index) => {
            const app = apps.find(({ key }) => key === JOB_APPS[note]);
            if (!app) {
              return null;
            }
            const lie = LIE[index] ?? LIE[0];
            return (
              <Div key={note} id={noteId(note)} className="grid min-w-0">
                {done.includes(note) ? (
                  <Done id={doneId(note)} app={app}>
                    {result}
                  </Done>
                ) : (
                  <Link
                    href={`/${locale}/${APPS_PATH}/${app.slug}`}
                    onNavigate={() => pick(note)}
                    className={cn(
                      PAPER,
                      "bg-[var(--site-paper)]",
                      lie,
                      open?.note === note && "invisible",
                    )}
                  >
                    <NoteFace app={app}>{text}</NoteFace>
                  </Link>
                )}
              </Div>
            );
          })}
        <Div
          id={YOURS_NOTE_ID}
          className="grid min-w-0 sm:col-span-2 lg:col-span-1"
        >
          <Link
            href={`#${YOURS_ID}`}
            className={cn(PAPER, "bg-[var(--site-yours)]", LIE[4])}
          >
            <Div className="flex flex-1 items-center gap-4 p-4 sm:min-h-44 sm:flex-col sm:items-start sm:justify-between sm:p-5 lg:min-h-[16rem] 2xl:min-h-[19rem] 2xl:p-6">
              <Span
                className={cn(
                  WORDS,
                  "flex-1 text-xl leading-tight sm:flex-none sm:text-3xl lg:text-[1.7rem] lg:leading-[1.08] 2xl:text-[2rem]",
                )}
              >
                {t("desk.yours")}
                <Span className="mt-1 block font-sans text-base font-medium tracking-normal sm:hidden">
                  {t("desk.write")}
                </Span>
              </Span>
              <Span className="hidden w-full items-center justify-between gap-2 text-base font-semibold whitespace-nowrap sm:flex">
                <Span>{t("desk.write")}</Span>
                <ArrowRight className="size-6 shrink-0" />
              </Span>
              <ArrowRight className="size-6 shrink-0 sm:hidden" />
            </Div>
          </Link>
        </Div>
      </Div>

      <Div
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-base text-white/85 lg:mt-10 lg:text-lg"
      >
        {!clear && (
          <P
            className={cn(
              "text-white",
              done.length > 0
                ? cn(WORDS, "text-2xl lg:text-3xl")
                : "font-semibold",
            )}
          >
            {left === 0
              ? t("desk.clear")
              : t(left === 1 ? "desk.lastOne" : "desk.left", { count: left })}
          </P>
        )}
        {done.length > 0 ? (
          <Button
            variant="ghost"
            onClick={startAgain}
            className="min-h-11 gap-2 px-3 text-base text-white hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="size-4" />
            {t("desk.again")}
          </Button>
        ) : (
          <P>{t(`desk.companies.${company}.sample`)}</P>
        )}
      </Div>

      {open && openApp && (
        <DeskWindow
          key={open.note}
          locale={locale}
          app={openApp}
          company={company}
          start={{ job: open.note }}
          from={open.from}
          landingId={doneId(open.note)}
          face={notes.find(({ job }) => job === open.note)?.text ?? ""}
          onDone={() =>
            setDone((before) =>
              before.includes(open.note) ? before : [...before, open.note],
            )
          }
          onClose={(finished) => close(open.note, finished)}
        />
      )}
    </>
  );
}

interface DeskNote {
  job: SampleJob;
  text: string;
  done: string;
}

/** The notes of a company in the words of its day. */
function deskNotes(locale: CountryLanguage, company: Field): DeskNote[] {
  const { t } = scopedTranslation.scopedT(locale);
  const desks: Record<Field, DeskNote[]> = {
    trade: NOTES.trade.map((job) => ({
      job,
      text: t(`desk.companies.trade.notes.${job}.text`),
      done: t(`desk.companies.trade.notes.${job}.done`),
    })),
    townHall: NOTES.townHall.map((job) => ({
      job,
      text: t(`desk.companies.townHall.notes.${job}.text`),
      done: t(`desk.companies.townHall.notes.${job}.done`),
    })),
    office: NOTES.office.map((job) => ({
      job,
      text: t(`desk.companies.office.notes.${job}.text`),
      done: t(`desk.companies.office.notes.${job}.done`),
    })),
    security: NOTES.security.map((job) => ({
      job,
      text: t(`desk.companies.security.notes.${job}.text`),
      done: t(`desk.companies.security.notes.${job}.done`),
    })),
  };
  return desks[company];
}

/** What stands on a note, and the colour of the app that settles it. */
function NoteFace({
  app,
  children,
}: {
  app: SiteApp;
  children: ReactNode;
}): JSX.Element {
  return (
    <>
      <Span
        aria-hidden={true}
        className={cn("h-2 shrink-0 lg:h-3", appTileTone(app.key))}
      />
      <Div
        onMouseEnter={preloadSampleStage}
        onTouchStart={preloadSampleStage}
        className="flex flex-1 items-center gap-4 p-4 sm:min-h-44 sm:flex-col sm:items-start sm:p-5 lg:min-h-[16rem] 2xl:min-h-[19rem] 2xl:p-6"
      >
        <Div className="sm:hidden">
          <AppTile app={app} />
        </Div>
        <Span
          className={cn(
            WORDS,
            "flex-1 text-xl leading-tight sm:text-2xl lg:text-[1.7rem] lg:leading-[1.08] 2xl:text-[2rem]",
          )}
        >
          {children}
        </Span>
        <Span className="hidden w-full items-center gap-3 text-base font-semibold sm:flex">
          <AppTile app={app} />
          <Span className="min-w-0 flex-1 leading-tight hyphens-auto">
            {app.name}
          </Span>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </Span>
      </Div>
    </>
  );
}

/** The place of a finished note: no paper, only what came of it. */
function Done({
  id,
  app,
  children,
}: {
  id: string;
  app: SiteApp;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-h-24 items-center gap-4 p-3 text-white sm:flex-col sm:justify-center sm:gap-5 sm:p-2 sm:text-center">
      <Div id={id} className="shrink-0">
        <AppTile app={app} size="large" />
      </Div>
      <Span
        className={cn(WORDS, "text-xl leading-tight lg:text-2xl 2xl:text-3xl")}
      >
        {children}
      </Span>
    </Div>
  );
}

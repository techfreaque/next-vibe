"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useEffect, useState } from "react";

import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { DeskWindow, type Place, placeOf } from "./desk-window";
import { useEvening } from "./evening";
import { Done, FOCUS_AFTER_MS, NoteFace, PAPER, WORDS } from "./note";
import { deskNotes, type DeskOf } from "./notes";
import { JOB_APPS, type SampleJob } from "./sample-company/jobs";
import { resetSampleCompany } from "./sample-company/stage";
import type { SiteApp } from "./site-app";
import { YoursNote } from "./yours-note";

/** No note lies straight. In the order of the notes, the yellow one last. */
const LIE = [
  "-rotate-[1.2deg] lg:-rotate-3 lg:translate-y-2",
  "rotate-[1.4deg] translate-x-1 lg:translate-x-0 lg:rotate-2 lg:-translate-y-3",
  "-rotate-[0.6deg] -translate-x-1 lg:translate-x-0 lg:-rotate-1 lg:translate-y-4",
  "rotate-[1.6deg] lg:rotate-3 lg:-translate-y-1",
  "-rotate-[1.3deg] lg:-rotate-2 lg:translate-y-3",
] as const;

const YOURS_NOTE_ID = "note-yours";

const noteId = (note: SampleJob): string => `note-${note}`;
/** The icon that stays where a note lay. */
const doneId = (note: SampleJob): string => `done-${note}`;

/**
 * The evening of a company: every note opens the real app, its own
 * button finishes the job, and the note is gone. Without a script a note leads
 * to the page of its app.
 */
export function Desk({
  locale,
  apps,
  of = "start",
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  of?: DeskOf;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const company = of === "start" ? "trade" : of;
  const notes = deskNotes(locale, of);
  const jobs = notes.map(({ job }) => job);
  const [done, setDone] = useState<readonly SampleJob[]>([]);
  const [open, setOpen] = useState<{ note: SampleJob; from: Place }>();
  const left = jobs.length - done.length;
  const { setOver } = useEvening();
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
  useEffect(() => setOver(left === 0), [left, setOver]);
  const startAgain = (): void => {
    resetSampleCompany(company);
    setDone([]);
  };

  return (
    <>
      <Div className="mx-auto grid max-w-[88rem] gap-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-5 lg:gap-5 2xl:gap-7">
        {notes.map(({ job: note, text, done: result }, index) => {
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
        {left === 0 && (
          <Div className="py-4 text-center text-white sm:col-span-2 lg:hidden">
            <P className={cn(WORDS, "text-4xl leading-none sm:text-5xl")}>
              {t("desk.clear")}
            </P>
            <P className="mt-2 text-xl text-white/90">{t("desk.evening")}</P>
          </Div>
        )}
        <Div
          id={YOURS_NOTE_ID}
          className="grid min-w-0 sm:col-span-2 lg:col-span-1"
        >
          <YoursNote
            locale={locale}
            className={cn(PAPER, LIE[4])}
            wordsClassName={WORDS}
          />
        </Div>
      </Div>

      <Div
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-base text-white/85 lg:mt-10 lg:text-lg"
      >
        {left > 0 && (
          <P
            className={cn(
              "text-white",
              done.length > 0
                ? cn(WORDS, "text-2xl lg:text-3xl")
                : "font-semibold",
            )}
          >
            {t(left === 1 ? "desk.lastOne" : "desk.left", { count: left })}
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
          <P>{t(`desk.companies.${of}.sample`)}</P>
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
          result={notes.find(({ job }) => job === open.note)?.done}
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

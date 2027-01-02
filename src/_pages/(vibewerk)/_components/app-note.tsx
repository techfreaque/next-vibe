"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { P } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useId, useState } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { DeskWindow, type Place, placeOf } from "./desk-window";
import { Done, FOCUS_AFTER_MS, NoteFace, PAPER } from "./note";
import type { DeskNote } from "./notes";
import { resetSampleCompany } from "./sample-company/stage";
import type { SiteApp } from "./site-app";

/** The records the note is from. */
const COMPANY = "trade";

/** The one note of an app page: its small job, done in the app itself. */
export function AppNote({
  locale,
  app,
  note,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  note: DeskNote;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const id = useId();
  const doneId = `${id}-done`;
  const [done, setDone] = useState(false);
  const [from, setFrom] = useState<Place>();
  return (
    <Div className="mx-auto w-full max-w-[26rem]">
      <Div id={id} className="grid">
        {done ? (
          <Div className="grid lg:min-h-[18rem]">
            <Done id={doneId} app={app}>
              {note.done}
            </Done>
          </Div>
        ) : (
          <Button
            variant="ghost"
            onClick={() => setFrom(placeOf(id))}
            className={cn(
              PAPER,
              "h-auto items-stretch justify-start gap-0 bg-[var(--site-paper)] p-0 whitespace-normal hover:bg-[var(--site-paper)] hover:text-[#191b1c] rotate-[1.2deg] lg:rotate-2",
              from && "invisible",
            )}
          >
            <NoteFace app={app} foot={appsT("open")}>
              {note.text}
            </NoteFace>
          </Button>
        )}
      </Div>
      <Div
        aria-live="polite"
        className="mt-5 text-center text-white/85 lg:mt-8"
      >
        {done ? (
          <Button
            variant="ghost"
            onClick={() => {
              resetSampleCompany(COMPANY);
              setDone(false);
            }}
            className="min-h-11 gap-2 px-3 text-base text-white hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="size-4" />
            {t("desk.back")}
          </Button>
        ) : (
          <P className="text-balance">{t("desk.companies.trade.sample")}</P>
        )}
      </Div>
      {from && (
        <DeskWindow
          locale={locale}
          app={app}
          company={COMPANY}
          start={{ job: note.job }}
          from={from}
          face={note.text}
          landingId={doneId}
          result={note.done}
          onDone={() => setDone(true)}
          onClose={() => {
            setFrom(undefined);
            // The note again, or what puts it back once it is done.
            setTimeout(
              () =>
                getElementById(id)
                  ?.parentElement?.querySelector("button")
                  ?.focus({ preventScroll: true }),
              FOCUS_AFTER_MS,
            );
          }}
        />
      )}
    </Div>
  );
}

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { getElementById } from "next-vibe/ui/lib/dom";
import type { JSX } from "react";
import { useId, useState } from "react";

import { DeskWindow, type Place, placeOf } from "./desk-window";
import type { Field } from "./fields";
import type { SampleStart } from "./sample-company/stage";
import { BUTTON } from "./section";
import type { SiteApp } from "./site-app";

interface Try {
  app: SiteApp;
  /** Whose records it opens with. */
  company?: Field;
  start: SampleStart;
  label: string;
  /** What came of the job, and the button that puts its window away. */
  result?: string;
  finishLabel?: string;
  onDone?: () => void;
}

/** Opens the real app on the records of the sample company. */
export function TryButton({
  locale,
  ...offer
}: Try & { locale: CountryLanguage }): JSX.Element {
  const id = useId();
  // The work in the window may change what the button offers next. The window
  // stays what it was opened as.
  const [open, setOpen] = useState<Try & { from: Place }>();
  return (
    <>
      <Div id={id} className="mx-auto mt-7 sm:w-fit xl:mt-10">
        <Button
          onClick={() => {
            const from = placeOf(id);
            if (from) {
              setOpen({ ...offer, from });
            }
          }}
          className={BUTTON}
        >
          {offer.label}
        </Button>
      </Div>
      {open && (
        <DeskWindow
          locale={locale}
          app={open.app}
          company={open.company}
          start={open.start}
          from={open.from}
          face={open.label}
          result={open.result}
          finishLabel={open.finishLabel}
          onDone={open.onDone}
          onClose={() => {
            setOpen(undefined);
            getElementById(id)?.querySelector("button")?.focus();
          }}
        />
      )}
    </>
  );
}

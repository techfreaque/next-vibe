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

/** Opens the real app on the records of the sample company. */
export function TryButton({
  locale,
  app,
  company,
  start,
  label,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  /** Whose records it opens with. */
  company?: Field;
  start: SampleStart;
  label: string;
}): JSX.Element {
  const id = useId();
  const [from, setFrom] = useState<Place>();
  return (
    <>
      <Div id={id} className="mx-auto mt-7 sm:w-fit xl:mt-10">
        <Button onClick={() => setFrom(placeOf(id))} className={BUTTON}>
          {label}
        </Button>
      </Div>
      {from && (
        <DeskWindow
          locale={locale}
          app={app}
          company={company}
          start={start}
          from={from}
          face={label}
          onClose={() => {
            setFrom(undefined);
            getElementById(id)?.querySelector("button")?.focus();
          }}
        />
      )}
    </>
  );
}

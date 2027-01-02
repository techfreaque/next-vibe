"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../industries/i18n";
import type { Field } from "./fields";
import { Headline, Lead } from "./section";
import type { SiteApp } from "./site-app";

const OwnContent = lazy(() => import("./own-section-content"));

const PLACE = "min-h-[30rem] rounded-none border-0 bg-transparent";

/** What only the page of this trade has. The town hall has its path instead. */
export type OwnField = Exclude<Field, "townHall">;

/** The log of the finding reads beside its words, the others need the width. */
const BESIDE: readonly OwnField[] = ["security"];

export function OwnSection({
  locale,
  field,
  apps,
}: {
  locale: CountryLanguage;
  field: OwnField;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const beside = BESIDE.includes(field);
  return (
    <Div
      className={cn(
        "grid gap-x-20 gap-y-7 xl:gap-y-14",
        beside && "items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
      )}
    >
      <Div
        className={cn(
          "flex flex-col items-center text-center",
          beside && "lg:items-start lg:text-left",
        )}
      >
        <Headline size="page" className="max-sm:text-4xl">
          {t(`own.${field}.title`)}
        </Headline>
        <Lead className="mt-4 max-w-[46rem] xl:mt-6 xl:text-2xl xl:leading-normal">
          {t(`own.${field}.text`)}
        </Lead>
      </Div>
      <Div className="min-w-0">
        <DeferredVisual placeholderClassName={PLACE}>
          <Suspense fallback={<Div aria-hidden={true} className={PLACE} />}>
            <OwnContent locale={locale} field={field} apps={apps} />
          </Suspense>
        </DeferredVisual>
      </Div>
    </Div>
  );
}

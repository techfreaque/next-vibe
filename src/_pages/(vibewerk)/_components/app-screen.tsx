"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../i18n";
import { type Screen, SCREENS } from "./app-facts";
import { AppWindow } from "./app-window";
import type { Field } from "./fields";
import { SAMPLE_COLOURS } from "./sample-colours";
import type { SiteApp } from "./site-app";

// All screens of the product in one chunk: pages load it once it is near.
const AppScreenContent = lazy(() => import("./app-screen-content"));

const PLACEHOLDER = "min-h-[16rem] sm:min-h-[24rem] rounded-none border-0";

interface AppScreenProps {
  locale: CountryLanguage;
  screen: Screen;
  apps: readonly SiteApp[];
  /** Fills the task list with the work of this field. */
  field?: Field;
  /** Shows shorter lists, where the place is short. */
  rows?: number;
}

/** A real screen of the product with sample data, in the window of its app. */
export function AppScreen({
  locale,
  screen,
  apps,
  field,
  rows,
}: AppScreenProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const app = apps.find(({ key }) => key === SCREENS[screen]);
  return (
    <>
      {app && (
        <AppWindow app={app} note={t("sample.note")}>
          <AppScreenBody
            locale={locale}
            screen={screen}
            field={field}
            rows={rows}
          />
        </AppWindow>
      )}
    </>
  );
}

/** The screen alone, for a window that shows more than one. */
export function AppScreenBody({
  locale,
  screen,
  field,
  rows,
}: Omit<AppScreenProps, "apps">): JSX.Element {
  return (
    <Div className={cn(SCREENS[screen] === "aiChat" && SAMPLE_COLOURS)}>
      <DeferredVisual placeholderClassName={PLACEHOLDER}>
        <Suspense fallback={<Div aria-hidden={true} className={PLACEHOLDER} />}>
          <AppScreenContent
            locale={locale}
            screen={screen}
            field={field}
            rows={rows}
          />
        </Suspense>
      </DeferredVisual>
    </Div>
  );
}

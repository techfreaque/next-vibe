"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { lazy, Suspense } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../i18n";
import { AppWindow } from "./app-window";
import type { Field } from "./fields";
import type { SiteApp } from "./site-app";

// All screens of the product in one chunk: pages load it once it is near.
const AppScreenContent = lazy(() => import("./app-screen-content"));

const PLACEHOLDER = "min-h-[24rem] rounded-none border-0";

/** The real screen of an app with sample data, in its window. */
export function AppScreen({
  locale,
  app,
  field,
  rows,
  className,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  /** Fills the task list with the work of this field. */
  field?: Field;
  /** Shows fewer invoices or items, where the place is short. */
  rows?: number;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <AppWindow app={app} note={t("sample.note")} className={className}>
      <DeferredVisual placeholderClassName={PLACEHOLDER}>
        <BareAppScreen locale={locale} app={app} field={field} rows={rows} />
      </DeferredVisual>
    </AppWindow>
  );
}

/** The same without its window, for a place that has one. */
export function BareAppScreen({
  locale,
  app,
  field,
  rows,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  field?: Field;
  rows?: number;
}): JSX.Element {
  return (
    <Suspense fallback={<DeferredPlaceholder />}>
      <AppScreenContent
        locale={locale}
        appKey={app.key}
        field={field}
        rows={rows}
      />
    </Suspense>
  );
}

function DeferredPlaceholder(): JSX.Element {
  return <Div aria-hidden={true} className="min-h-[24rem] bg-muted/30" />;
}

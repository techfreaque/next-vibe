"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { LauncherAppTile } from "next-vibe/help-tool/shell/launcher";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Grip } from "next-vibe/ui/components/icons/Grip";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { getElementById } from "next-vibe/ui/lib/dom";
import { getScreenHeight } from "next-vibe/ui/lib/screen";
import type { JSX } from "react";
import { lazy, Suspense, useState } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { APP_FACTS, THINGS } from "./app-facts";
import { AppScreenBody } from "./app-screen";
import { Window } from "./app-window";
import type { SiteApp } from "./site-app";

// The screens of the product stay out of the first script of the page.
const Waiting = lazy(() => import("./waiting"));

const WAITING_HEIGHT = "min-h-[20rem] rounded-none border-0 sm:min-h-[10rem]";

const PROGRAM_ID = "program";

/** The bar of the site stays on top of the page. */
const BAR_HEIGHT = 64;

/** Rows of a list: enough to see how it works. */
const ROWS = 4;

/**
 * The program itself to click through: its start page with what waits and every
 * app, and behind each app its real screen. Without a script, or opened in a
 * new tab, an app leads to its own page.
 */
export function Program({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [open, setOpen] = useState<SiteApp>();
  const show = (app: SiteApp | undefined): void => {
    setOpen(app);
    // On a phone the window is taller than the screen: begin at its top.
    const program = getElementById(PROGRAM_ID);
    const frame = program?.getBoundingClientRect();
    if (
      frame &&
      (frame.top < BAR_HEIGHT || frame.height > getScreenHeight(logger))
    ) {
      program?.scrollIntoView({ block: "start" });
    }
  };
  return (
    <Div id={PROGRAM_ID} className="mt-8 scroll-mt-20 xl:mt-12">
      <Window
        icon={
          open ? (
            <AppTile app={open} size="small" />
          ) : (
            <Grip className="size-5 text-primary" />
          )
        }
        name={open ? open.name : t("program.back")}
        note={t("sample.note")}
        className="border-transparent"
      >
        <Div aria-live="polite" className="lg:min-h-[32rem]">
          {open ? (
            <>
              <Div className="flex flex-wrap items-center justify-between gap-x-6 border-b border-border px-2 sm:px-4">
                <Button
                  variant="ghost"
                  onClick={() => show(undefined)}
                  className="min-h-12 gap-2 px-2 text-base font-semibold text-primary"
                >
                  <Grip className="size-5" />
                  {t("program.back")}
                </Button>
                <Link
                  href={`/${locale}/${APPS_PATH}/${open.slug}`}
                  className="inline-flex min-h-12 items-center gap-2 px-2 text-base font-semibold text-primary hover:underline hover:underline-offset-4"
                >
                  {t("program.more")}
                  <ArrowRight className="size-5 max-sm:hidden" />
                </Link>
              </Div>
              <AppTabs key={open.key} locale={locale} app={open} />
            </>
          ) : (
            <Div className="bg-muted/30 pb-6 sm:pb-8">
              <DeferredVisual placeholderClassName={WAITING_HEIGHT}>
                <Suspense
                  fallback={
                    <Div aria-hidden={true} className={WAITING_HEIGHT} />
                  }
                >
                  <Waiting locale={locale} />
                </Suspense>
              </DeferredVisual>
              <P className="px-4 pb-4 text-base font-semibold sm:px-8">
                {t("program.try")}
              </P>
              <Div className="grid grid-cols-3 gap-x-2 gap-y-3 px-2 hyphens-auto max-sm:[&>*:nth-child(n+10)]:hidden sm:grid-cols-5 sm:gap-y-5 sm:px-6 lg:grid-cols-7 xl:grid-cols-10">
                {apps.map((app) => (
                  <Span key={app.key} className="grid min-w-0">
                    <LauncherAppTile
                      app={{ ...app, label: app.name }}
                      href={`/${locale}/${APPS_PATH}/${app.slug}`}
                      onOpen={() => show(app)}
                    />
                  </Span>
                ))}
              </Div>
            </Div>
          )}
        </Div>
      </Window>
    </Div>
  );
}

/** The three things the page of an app tells, each on its real screen. */
function AppTabs({
  locale,
  app,
}: {
  locale: CountryLanguage;
  app: SiteApp;
}): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  const { screens } = APP_FACTS[app.key];
  return (
    <Tabs defaultValue={THINGS[0]}>
      <TabsList
        aria-label={app.name}
        className="flex h-auto w-full justify-start gap-x-6 overflow-x-auto rounded-none border-0 border-b border-border bg-transparent px-4 py-0 max-sm:flex-col max-sm:items-stretch sm:px-6"
      >
        {THINGS.map((thing) => (
          <TabsTrigger
            key={thing}
            value={thing}
            className="min-h-11 shrink-0 justify-start rounded-none border-0 border-b-2 border-transparent bg-transparent px-0 text-base font-medium text-muted-foreground hover:text-foreground focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:border-[var(--site-yours)] data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            {appsT(`items.${app.key}.things.${thing}.title`)}
          </TabsTrigger>
        ))}
      </TabsList>
      {THINGS.map((thing, index) => (
        <TabsContent key={thing} value={thing} className="mt-0">
          <AppScreenBody
            locale={locale}
            screen={screens[index] ?? screens[0]}
            rows={ROWS}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}

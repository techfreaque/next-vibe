"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { DeferredVisual } from "@/_pages/_components/samples/deferred-visual";

import { scopedTranslation } from "../i18n";
import { BareAppScreen } from "./app-screen";
import { AppWindow } from "./app-window";
import { ReminderSample } from "./sample-chat";
import { SAMPLE_COLOURS } from "./sample-colours";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

/** What happens in a day, and the app that deals with it. */
const MOMENTS = [
  ["remind", "aiChat"],
  ["stock", "inventory"],
  ["tasks", "projects"],
] as const;

/** Two items tell it: one runs out, one does not. */
const ROWS = 2;

const PLACEHOLDER = "min-h-[30rem] rounded-none border-0";

/** Three moments of a working day, each with the screen that settles it. */
export function Day({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const moments = MOMENTS.flatMap(([moment, key]) => {
    const app = apps.find((candidate) => candidate.key === key);
    return app ? [{ moment, app }] : [];
  });
  return (
    <Tabs
      defaultValue={moments[0]?.moment}
      className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <Div>
        <Headline size="section">{t("day.title")}</Headline>
        <TabsList
          aria-label={t("day.label")}
          className="mt-7 flex h-auto w-full flex-col items-stretch rounded-none border-0 bg-transparent p-0 lg:mt-12"
        >
          {moments.map(({ moment }) => (
            <TabsTrigger
              key={moment}
              value={moment}
              className="group flex h-auto flex-col items-start rounded-none border-0 border-l-4 border-border bg-transparent px-5 py-4 text-left whitespace-normal text-foreground focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:border-[var(--site-yours)] data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              <Span className="text-xl leading-snug font-semibold sm:text-2xl">
                {t(`day.moments.${moment}.title`)}
              </Span>
              <Span className="mt-1.5 hidden text-lg leading-relaxed font-normal text-muted-foreground group-data-[state=active]:block">
                {t(`day.moments.${moment}.text`)}
              </Span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Div>
      <Div className="min-w-0">
        {moments.map(({ moment, app }) => (
          <TabsContent key={moment} value={moment} className="mt-0">
            <AppWindow app={app} note={t("sample.note")}>
              <Div className={cn(moment === "remind" && SAMPLE_COLOURS)}>
                <DeferredVisual placeholderClassName={PLACEHOLDER}>
                  {moment === "remind" ? (
                    <ReminderSample locale={locale} />
                  ) : (
                    <BareAppScreen locale={locale} app={app} rows={ROWS} />
                  )}
                </DeferredVisual>
              </Div>
            </AppWindow>
          </TabsContent>
        ))}
      </Div>
    </Tabs>
  );
}

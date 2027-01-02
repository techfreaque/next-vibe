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
import { useWindowSize } from "next-vibe/ui/hooks/use-window-size";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useState } from "react";

import { type AppKey, type Screen, SCREENS } from "./app-facts";
import { AppScreen } from "./app-screen";
import type { Field } from "./fields";
import type { SiteApp } from "./site-app";
import { SiteTile } from "./site-tile";
import { TryButton } from "./try-button";

/** Enough to see how a list works, and the one it is about among others. */
const ROWS = 3;
/** A phone draws every record as a card: one says it all. */
const ROWS_ON_PHONE = 1;
const PHONE_BELOW = 640;

/** Prepared answers of the AI: there is nothing to use in them. */
const LOOK_ONLY: readonly Screen[] = ["chat", "schedule"];

const TRIGGER =
  "group flex h-auto min-w-0 rounded-2xl border-2 border-transparent bg-transparent text-foreground whitespace-normal focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:border-primary data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-none";

const NAME =
  "font-bold [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]";

/**
 * One large screen of the product, and the steps that change it. Steps with a
 * text stand as cards above it, steps without one as a row of apps.
 */
export function StageTabs({
  locale,
  apps,
  label,
  steps,
  field,
  story,
  tryLabel,
  sale,
  path,
  open,
  onOpen,
  children,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  /** Names the row of steps for a screen reader. */
  label: string;
  steps: ReadonlyArray<{ title: string; text?: string; screen: Screen }>;
  field?: Field;
  /** The steps are those of this app: each shows the record it talks about. */
  story?: AppKey;
  /** Says on a button that the screen opens for the visitor to use. */
  tryLabel?: string;
  /** All steps show one sale, each at its own screen. */
  sale?: boolean;
  /** One step leads to the next: they stand below each other, beside the screen. */
  path?: boolean;
  /** The step that shows, where the page decides it. */
  open?: number;
  onOpen?: (step: number) => void;
  /** Stands between the steps and the screen. */
  children?: ReactNode;
}): JSX.Element {
  const { width } = useWindowSize();
  const [chosen, setChosen] = useState(0);
  const shown = steps[open ?? chosen] ?? steps[0];
  const told = steps.some(({ text }) => text !== undefined);
  return (
    <Tabs
      value={shown?.title}
      className={cn(
        path &&
          "lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-x-14",
      )}
      onValueChange={(next) => {
        const step = steps.findIndex(({ title }) => title === next);
        setChosen(step);
        onOpen?.(step);
      }}
    >
      <TabsList
        aria-label={label}
        className={cn(
          "grid h-auto w-full overflow-visible rounded-none border-0 bg-transparent p-0",
          told
            ? path
              ? "gap-1"
              : "gap-1 md:grid-cols-3 md:items-stretch md:gap-4"
            : // On a phone a column is as wide as its word.
              "mx-auto max-w-[64rem] grid-cols-[repeat(4,auto)] gap-1 sm:grid-cols-4 sm:gap-4",
        )}
      >
        {steps.map(({ title, text, screen }, index) => {
          const app = apps.find(({ key }) => key === SCREENS[screen]);
          return told ? (
            <TabsTrigger
              key={title}
              value={title}
              className={cn(
                TRIGGER,
                "flex-col items-start justify-start px-4 py-3 text-left",
                !path && "md:p-6",
              )}
            >
              <Span
                className={cn(NAME, "text-xl leading-tight xl:text-[1.7rem]")}
              >
                {index + 1}. {title}
              </Span>
              <Span
                className={cn(
                  "mt-2 hidden text-base leading-relaxed font-normal text-pretty group-data-[state=active]:block xl:text-lg",
                  !path && "md:block",
                )}
              >
                {text}
              </Span>
            </TabsTrigger>
          ) : (
            <TabsTrigger
              key={title}
              value={title}
              className={cn(
                TRIGGER,
                "flex-col items-center gap-2 px-1 py-3 sm:flex-row sm:justify-center sm:gap-4 sm:py-4",
              )}
            >
              {app && <SiteTile app={app} />}
              <Span
                className={cn(
                  NAME,
                  "text-sm whitespace-nowrap sm:text-xl xl:text-2xl",
                )}
              >
                <Span className="max-sm:hidden">{index + 1}. </Span>
                {title}
              </Span>
            </TabsTrigger>
          );
        })}
      </TabsList>
      {children && <Div className="mt-3 xl:mt-5">{children}</Div>}
      {steps.map(({ title, screen }, index) => {
        const app = apps.find(({ key }) => key === SCREENS[screen]);
        return (
          <TabsContent
            key={title}
            value={title}
            className={cn(
              children ? "mt-3 xl:mt-5" : "mt-4 xl:mt-8",
              path && "lg:mt-0 xl:mt-0",
            )}
          >
            {/* Beside the large type of the page a table needs larger letters. */}
            <Div className={cn(!path && "xl:[zoom:1.1] 2xl:[zoom:1.25]")}>
              <AppScreen
                locale={locale}
                screen={screen}
                about={story && { app: story, step: index }}
                apps={apps}
                field={field}
                sale={sale}
                rows={width < PHONE_BELOW ? ROWS_ON_PHONE : ROWS}
              />
            </Div>
            {tryLabel &&
              app &&
              !(field
                ? SCREENS[screen] === "aiChat"
                : LOOK_ONLY.includes(screen)) && (
                <TryButton
                  locale={locale}
                  app={app}
                  company={field}
                  start={{ app: app.key, screen }}
                  label={tryLabel}
                />
              )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

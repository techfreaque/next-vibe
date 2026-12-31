"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import { chosenCard } from "./app-card";
import type { AppCard } from "./definition";
import { scopedTranslation } from "./i18n";
import { type AppSet, type AppSetId, appsOfSet } from "./sets";
import { AppTile } from "./tile";

/** Icons a set card shows before it counts the rest. */
const SHOWN = 6;

/** Ready sets on top of the apps. Several add up. */
export function SetCards({
  sets,
  apps,
  picked,
  locale,
  firstDay,
  onToggle,
}: {
  sets: readonly AppSet[];
  apps: readonly AppCard[];
  picked: readonly AppSetId[];
  locale: CountryLanguage;
  /** Tells what the first day looks like, where a setup is under way. */
  firstDay: boolean;
  onToggle: (id: AppSetId) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const keys = apps.map(({ key }) => key);
  return (
    <Div className="flex min-w-0 flex-col gap-3">
      <Div className="flex flex-col gap-0.5">
        <H2 className="m-0 border-none p-0 text-base font-semibold">
          {t("setsTitle")}
        </H2>
        <P className="text-sm text-muted-foreground">{t("setsHelp")}</P>
      </Div>
      <Div className="flex snap-x gap-2 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
        {sets.map((set) => {
          const pressed = picked.includes(set.id);
          const inside = appsOfSet(set, keys);
          const shown = apps
            .filter(({ key }) => inside.includes(key))
            .slice(0, SHOWN);
          return (
            <Button
              key={set.id}
              type="button"
              variant="outline"
              aria-pressed={pressed}
              onClick={() => onToggle(set.id)}
              className={cn(
                "h-auto w-64 shrink-0 snap-start flex-col items-start justify-start gap-1 whitespace-normal rounded-lg bg-card p-3 text-start font-normal sm:w-auto sm:shrink",
                pressed && chosenCard,
              )}
            >
              <Span className="font-medium">{t(`sets.${set.id}.name`)}</Span>
              <Span className="text-sm leading-snug text-muted-foreground">
                {t(`sets.${set.id}.sentence`)}
              </Span>
              {firstDay && (
                <Span className="text-sm leading-snug">
                  <Span className="text-muted-foreground">
                    {t("firstDayLabel")}
                  </Span>{" "}
                  {t(`sets.${set.id}.firstDay`)}
                </Span>
              )}
              <Span className="mt-auto flex items-center gap-1 pt-2">
                {shown.map((app) => (
                  <AppTile key={app.key} app={app} size="small" />
                ))}
                {inside.length > shown.length && (
                  <Span className="pl-1 text-xs text-muted-foreground">
                    +{inside.length - shown.length}
                  </Span>
                )}
              </Span>
            </Button>
          );
        })}
      </Div>
    </Div>
  );
}

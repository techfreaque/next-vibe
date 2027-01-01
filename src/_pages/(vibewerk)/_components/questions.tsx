"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import type { JSX } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { AppScreen } from "./app-screen";
import type { SiteApp } from "./site-app";

/** Questions of a morning. Each opens the screen that answers it. */
export function Questions({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Tabs defaultValue={apps[0]?.key}>
      <TabsList
        aria-label={t("questions.label")}
        className="grid h-auto w-full gap-2 rounded-none border-0 bg-transparent p-0 lg:grid-cols-5 lg:gap-4"
      >
        {apps.map((app) => (
          <TabsTrigger
            key={app.key}
            value={app.key}
            className="h-auto items-center justify-start gap-4 rounded-2xl border-0 bg-muted p-3 text-left text-lg font-semibold whitespace-normal data-[state=active]:bg-[var(--site-ground)] data-[state=active]:text-white data-[state=active]:shadow-none lg:h-full lg:flex-col lg:items-start lg:p-5 xl:text-xl"
          >
            <AppTile app={app} />
            <Span className="leading-tight text-balance">
              {appsT(`items.${app.key}.question`)}
            </Span>
          </TabsTrigger>
        ))}
      </TabsList>
      {apps.map((app) => (
        <TabsContent
          key={app.key}
          value={app.key}
          className="mt-5 min-w-0 lg:mt-8"
        >
          <AppScreen locale={locale} app={app} />
          <Link
            href={`/${locale}/${APPS_PATH}/${app.slug}`}
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-medium text-primary underline-offset-4 hover:underline"
          >
            {t("questions.open", { app: app.name })}
            <ArrowRight className="size-4" />
          </Link>
        </TabsContent>
      ))}
    </Tabs>
  );
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { Headline } from "./section";
import { groupApps, type SiteApp } from "./site-app";

/** Every app under the job it does, found by the question it answers. */
export function AppList({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Div className="grid gap-y-12 xl:gap-y-20">
      {groupApps(apps).map((group) => (
        <Div
          key={group.job}
          className="grid gap-x-16 gap-y-4 border-t-2 border-foreground pt-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] xl:pt-8"
        >
          <Headline size="item">{t(`jobs.names.${group.job}`)}</Headline>
          <Div>
            {group.apps.map((app) => (
              <Link
                key={app.key}
                href={`/${locale}/${APPS_PATH}/${app.slug}`}
                className="group flex items-center gap-4 border-b border-border py-4 outline-offset-4 last:border-b-0 focus-visible:outline-3 focus-visible:outline-primary sm:gap-6 xl:py-5"
              >
                <AppTile app={app} size="large" />
                <Span className="min-w-0 flex-1">
                  <Span className="block text-xl leading-tight font-bold tracking-[-0.015em] text-pretty group-hover:underline group-hover:underline-offset-4 xl:text-3xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
                    {appsT(`items.${app.key}.question`)}
                  </Span>
                  <Span className="mt-1 block text-base text-muted-foreground xl:text-lg">
                    {app.name}
                  </Span>
                </Span>
                <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            ))}
          </Div>
        </Div>
      ))}
    </Div>
  );
}

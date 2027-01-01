import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { objectEntries } from "next-vibe/core/utils/object";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { H3 } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { JOBS } from "./app-facts";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

/** The apps by the job they do, in words. */
export function Jobs({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <>
      <Headline size="small">{t("jobs.title")}</Headline>
      <Div className="mt-6 xl:mt-10">
        {objectEntries(JOBS).map(([job, keys]) => (
          <Div
            key={job}
            className="grid items-baseline gap-x-12 gap-y-1 border-t border-border py-2.5 sm:py-3.5 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)] xl:py-7"
          >
            <H3 className="text-2xl font-bold tracking-tight sm:text-3xl xl:text-5xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
              {t(`jobs.names.${job}`)}
            </H3>
            <Div className="flex flex-wrap gap-x-4 lg:gap-x-7">
              {keys.flatMap((key) => {
                const app = apps.find((candidate) => candidate.key === key);
                return app
                  ? [
                      <Link
                        key={key}
                        href={`/${locale}/${APPS_PATH}/${app.slug}`}
                        className="inline-flex min-h-8 items-center gap-2 text-base underline decoration-border underline-offset-4 hover:decoration-current sm:min-h-10 sm:no-underline sm:hover:underline lg:min-h-11 lg:text-lg"
                      >
                        <Span className="max-sm:hidden">
                          <AppTile app={app} size="small" />
                        </Span>
                        {app.name}
                      </Link>,
                    ]
                  : [];
              })}
            </Div>
          </Div>
        ))}
      </Div>
      <Link
        href={`/${locale}/${APPS_PATH}`}
        className="mt-4 inline-flex min-h-11 items-center text-lg font-semibold text-primary underline underline-offset-4"
      >
        {t("jobs.all", { count: apps.length })}
      </Link>
    </>
  );
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Ul } from "next-vibe/ui/components/ul";
import type { JSX } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { APPS_PATH } from "../offer";
import type { SiteApp } from "./site-app";
import { YoursPlace } from "./yours-place";

/** Every app as its icon around the free place for the app the visitor lacks. */
export function AppWall({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Ul className="grid grid-cols-4 gap-1 sm:grid-cols-6 sm:gap-x-3 lg:grid-cols-8 xl:grid-cols-10">
      <Li className="col-span-full mb-5 lg:col-span-4 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:mb-0 xl:col-start-7">
        <YoursPlace locale={locale} />
      </Li>
      {apps.map((app) => (
        <Li key={app.key}>
          <Link
            href={`/${locale}/${APPS_PATH}/${app.slug}`}
            title={appsT(`items.${app.key}.question`)}
            className="group flex h-full flex-col items-center gap-2 rounded-2xl px-1 py-3 text-center outline-offset-2 hover:bg-muted sm:gap-3 xl:py-4"
          >
            <AppTile app={app} size="large" />
            <Span className="text-xs leading-tight text-balance hyphens-auto sm:text-sm 2xl:text-base">
              {app.name}
            </Span>
          </Link>
        </Li>
      ))}
    </Ul>
  );
}

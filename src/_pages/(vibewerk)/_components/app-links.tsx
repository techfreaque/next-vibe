import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { APPS_PATH } from "../offer";
import type { SiteApp } from "./site-app";

/** Icon and name of some apps, each leading to its page. */
export function AppLinks({
  locale,
  apps,
  className,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  className?: string;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {apps.map((app) => (
        <Link
          key={app.key}
          href={`/${locale}/${APPS_PATH}/${app.slug}`}
          className="flex min-h-14 items-center gap-3 text-base leading-tight font-semibold underline-offset-4 hover:underline sm:text-lg"
        >
          <AppTile app={app} />
          {app.name}
        </Link>
      ))}
    </Div>
  );
}

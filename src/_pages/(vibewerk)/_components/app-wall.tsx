import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Ul } from "next-vibe/ui/components/ul";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { APPS_PATH } from "../offer";
import type { SiteApp } from "./site-app";

export const YOURS_ID = "yours";

const TILE_LINK =
  "group flex h-full flex-col items-center gap-2 rounded-2xl px-1 py-3 text-center outline-offset-2 hover:bg-muted sm:gap-3 xl:py-4";
const TILE_NAME =
  "text-xs leading-tight text-balance hyphens-auto sm:text-sm xl:text-base";

/** Every app as its icon, and one free place for the app the visitor lacks. */
export function AppWall({
  locale,
  apps,
  className,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  className: string;
}): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Ul className={cn("grid gap-x-1 gap-y-1 sm:gap-x-3", className)}>
      {apps.map((app) => (
        <Li key={app.key}>
          <Link
            href={`/${locale}/${APPS_PATH}/${app.slug}`}
            title={appsT(`items.${app.key}.question`)}
            className={TILE_LINK}
          >
            <AppTile app={app} size="large" />
            <Span className={TILE_NAME}>{app.name}</Span>
          </Link>
        </Li>
      ))}
      <Li>
        <Link href={`/${locale}#${YOURS_ID}`} className={TILE_LINK}>
          <YoursTile />
          <Span className={cn(TILE_NAME, "font-bold")}>
            {appsT("yours.name")}
          </Span>
        </Link>
      </Li>
    </Ul>
  );
}

/** The free place: yellow, like everything that comes from the visitor. */
export function YoursTile(): JSX.Element {
  return (
    <Div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--site-yours)] text-[#191b1c] sm:size-16 xl:size-20">
      <Plus className="size-7 sm:size-8 xl:size-10" />
    </Div>
  );
}

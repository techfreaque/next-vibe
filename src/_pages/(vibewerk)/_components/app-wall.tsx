import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { appTileTone } from "next-vibe/help-tool/shell/app-tones";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX, ReactNode } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import type { AppKey } from "./app-facts";
import type { SiteApp } from "./site-app";

/** A phone shows these many, then the way to the rest. */
const ON_PHONE = "max-sm:[&>*:nth-child(n+4):not(:last-child)]:hidden";

const TILE =
  "grid aspect-[7/4] sm:aspect-[5/4] place-items-center rounded-2xl transition-transform duration-200 group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 sm:rounded-3xl";
const GLYPH = "size-14 sm:size-16 xl:size-20 2xl:size-24";

const YOURS = "bg-[var(--site-yours)] text-[#191b1c]";

/** Every app in its colour with the question it answers, and one free place. */
export function AppWall({
  locale,
  apps,
  yoursHref,
  short = false,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  /** Where the free place leads. */
  yoursHref: string;
  /** Shows a phone only the first ones. */
  short?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <Div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 xl:grid-cols-5 xl:gap-x-8 xl:gap-y-14",
        short && ON_PHONE,
      )}
    >
      {apps.map((app) => (
        <WallTile
          key={app.key}
          href={`/${locale}/${APPS_PATH}/${app.slug}`}
          tone={appTileTone(app.key)}
          glyph={<Icon icon={app.icon} className={GLYPH} />}
          name={app.name}
          question={appsT(`items.${app.key}.question`)}
        />
      ))}
      <WallTile
        href={yoursHref}
        tone={YOURS}
        glyph={<Plus className={GLYPH} />}
        name={t("wall.yours.name")}
        question={t("wall.yours.question")}
      />
    </Div>
  );
}

/** The apps of one job, and what else belongs there, as a centred row. */
export function AppRow({
  locale,
  apps,
  more,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  /** A part of an app people look for by its own name. */
  more?: {
    href: string;
    of: AppKey;
    icon: IconKey;
    name: string;
    question: string;
  };
}): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  const place =
    "w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] xl:w-[calc(20%-1.6rem)]";
  return (
    <Div className="flex flex-wrap justify-center gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-10 xl:gap-x-8">
      {apps.map((app) => (
        <Div key={app.key} className={place}>
          <WallTile
            href={`/${locale}/${APPS_PATH}/${app.slug}`}
            tone={appTileTone(app.key)}
            glyph={<Icon icon={app.icon} className={GLYPH} />}
            name={app.name}
            question={appsT(`items.${app.key}.question`)}
          />
        </Div>
      ))}
      {more && (
        <Div className={place}>
          <WallTile
            href={more.href}
            tone={appTileTone(more.of)}
            glyph={<Icon icon={more.icon} className={GLYPH} />}
            name={more.name}
            question={more.question}
          />
        </Div>
      )}
    </Div>
  );
}

function WallTile({
  href,
  tone,
  glyph,
  name,
  question,
}: {
  href: string;
  tone: string;
  glyph: ReactNode;
  name: string;
  question: string;
}): JSX.Element {
  return (
    <Link
      href={href}
      className="group block min-w-0 rounded-3xl outline-offset-4 focus-visible:outline-3 focus-visible:outline-primary"
    >
      <Span aria-hidden={true} className={cn(TILE, tone)}>
        {glyph}
      </Span>
      <Span className="mt-3 block text-lg leading-tight font-bold tracking-[-0.01em] hyphens-auto [hyphenate-limit-chars:10_6_8] sm:mt-4 sm:text-xl 2xl:text-2xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
        {name}
      </Span>
      <Span className="mt-1 block text-base leading-snug text-pretty text-foreground/75 sm:text-lg">
        {question}
      </Span>
    </Link>
  );
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode } from "react";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { appTone, groupApps, type SiteApp } from "./site-app";

/** Only for what the visitor says. */
const YOURS = "bg-[var(--site-yours)] text-[#191b1c]";

const GLYPH = "size-4 shrink-0 sm:size-5";

/**
 * Every app as a note in the colour of its job, with the question it answers,
 * and one free note. A phone shows the first of each job.
 */
export function AppWall({
  locale,
  apps,
  yoursHref,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
  /** Where the free note leads. */
  yoursHref: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:gap-5">
      {groupApps(apps).flatMap(({ apps: group }) =>
        group.map((app, index) => (
          <WallApp
            key={app.key}
            locale={locale}
            app={app}
            className={index > 0 ? "max-sm:hidden" : undefined}
          />
        )),
      )}
      <WallNote
        href={yoursHref}
        tone={YOURS}
        glyph={<Plus className={GLYPH} />}
        name={t("wall.yours.name")}
        question={t("wall.yours.question")}
      />
    </Div>
  );
}

/** The apps of one job as a centred row. */
export function AppRow({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  return (
    <Div className="flex flex-wrap justify-center gap-3 sm:gap-4">
      {apps.map((app) => (
        <WallApp
          key={app.key}
          locale={locale}
          app={app}
          className="w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.7rem)] xl:w-[calc(20%-0.8rem)]"
        />
      ))}
    </Div>
  );
}

function WallApp({
  locale,
  app,
  className,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  className?: string;
}): JSX.Element {
  const { t } = appsTranslation.scopedT(locale);
  return (
    <WallNote
      href={`/${locale}/${APPS_PATH}/${app.slug}`}
      tone={appTone(app.key)}
      glyph={<Icon icon={app.icon} className={GLYPH} />}
      name={app.name}
      question={t(`items.${app.key}.question`)}
      className={className}
    />
  );
}

function WallNote({
  href,
  tone,
  glyph,
  name,
  question,
  className,
}: {
  href: string;
  tone: string;
  glyph: ReactNode;
  name: string;
  question: string;
  className?: string;
}): JSX.Element {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-h-32 min-w-0 flex-col justify-between gap-4 rounded-sm p-4 max-[389px]:px-2.5 outline-offset-4 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-40 sm:p-5 2xl:min-h-48 2xl:p-6",
        tone,
        className,
      )}
    >
      <Span className="text-xl leading-[1.12] font-bold tracking-[-0.015em] text-balance hyphens-auto [overflow-wrap:anywhere] [hyphenate-limit-chars:12_6_5] sm:text-2xl 2xl:text-[1.85rem] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
        {question}
      </Span>
      <Span className="flex items-center gap-2 text-sm leading-tight font-medium sm:text-base">
        {glyph}
        {name}
      </Span>
    </Link>
  );
}

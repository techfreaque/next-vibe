import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { INDUSTRIES_PATH } from "../offer";
import { FIELD_FACTS, FIELDS } from "./fields";
import { Headline } from "./section";
import type { SiteApp } from "./site-app";

/** One card per field, with the sentence everybody there has said before. */
export function IndustryCards({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return (
    <Div className="grid gap-5 md:grid-cols-2 xl:gap-7">
      {FIELDS.map((field) => (
        <Link
          key={field}
          href={`/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`}
          className="group flex min-h-72 flex-col rounded-3xl bg-card p-7 outline-offset-4 sm:p-9 xl:min-h-80"
        >
          <Span className="flex items-center justify-between text-lg font-medium">
            {industriesT(`items.${field}.name`)}
            <ArrowRight className="size-6 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Span>
          <Headline
            size="section"
            className="mt-5 mb-10 group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8"
          >
            {industriesT(`items.${field}.hook`)}
          </Headline>
          <Span className="mt-auto flex flex-wrap gap-2">
            {FIELD_FACTS[field].apps.flatMap((key) => {
              const app = apps.find((candidate) => candidate.key === key);
              return app ? [<AppTile key={key} app={app} />] : [];
            })}
          </Span>
        </Link>
      ))}
    </Div>
  );
}

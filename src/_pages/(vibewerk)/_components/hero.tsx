import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { Desk } from "./desk";
import { PageHead } from "./page-head";
import type { SiteApp } from "./site-app";

/** What it is, what to do next, and a desk full of notes to clear. */
export function Hero({
  locale,
  apps,
}: {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <PageHead locale={locale} title={t("hero.title")} text={t("hero.text")}>
      <Desk locale={locale} apps={apps} />
    </PageHead>
  );
}

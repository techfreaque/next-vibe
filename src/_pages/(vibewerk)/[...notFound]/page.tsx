import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { MissingPage } from "../_components/missing-page";
import { scopedTranslation } from "../i18n";
import { site } from "../site";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface NotFoundPageData {
  locale: CountryLanguage;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = scopedTranslation.scopedT((await params).locale);
  return {
    title: toTranslatedKey(`${t("missing.metaTitle")}: ${site.name}`),
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
}: Props): Promise<NotFoundPageData> {
  return { locale: (await params).locale };
}

export function TanstackPage({ locale }: NotFoundPageData): JSX.Element {
  return <MissingPage locale={locale} />;
}

/** Next.js shows `not-found.tsx` and answers 404, not 200. */
export default function NotFound(): never {
  return notFound();
}

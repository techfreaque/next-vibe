"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { legalPagePath } from "next-vibe/core/site/legal-pages";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";

export function GuestTermsNotice({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const termsPath = legalPagePath("terms");
  if (termsPath === undefined) {
    return null;
  }

  return (
    <P className="mt-2 text-center text-xs text-muted-foreground">
      {t("guestTerms.before")}{" "}
      <Link
        href={`/${locale}/${termsPath}`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-foreground"
      >
        {t("guestTerms.link")}
      </Link>
      {t("guestTerms.after")}
    </P>
  );
}

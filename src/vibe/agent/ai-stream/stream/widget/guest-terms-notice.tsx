"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { legalPagePath } from "next-vibe/core/site/legal-pages";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";

/** One of the hints inside the empty message field. */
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
    <Div
      className="whitespace-nowrap text-[11px] text-muted-foreground"
      // The field keeps the focus, and with it the keyboard of a phone.
      onMouseDown={(event) => event.preventDefault()}
    >
      {t("guestTerms.before")}{" "}
      <Link
        href={`/${locale}/${termsPath}`}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto -my-2 inline-block py-2 underline underline-offset-2 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      >
        {t("guestTerms.link")}
      </Link>
      {t("guestTerms.after")}
    </Div>
  );
}

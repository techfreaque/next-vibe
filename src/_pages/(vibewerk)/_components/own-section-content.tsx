"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";

import { FindingLog } from "./finding-log";
import { LastDays } from "./last-days";
import type { OwnField } from "./own-section";
import type { SiteApp } from "./site-app";
import { SiteDay } from "./site-day";

export default function OwnSectionContent({
  locale,
  field,
  apps,
}: {
  locale: CountryLanguage;
  field: OwnField;
  apps: readonly SiteApp[];
}): JSX.Element {
  switch (field) {
    case "trade":
      return <SiteDay locale={locale} apps={apps} />;
    case "office":
      return <LastDays locale={locale} />;
    case "security":
      return <FindingLog locale={locale} apps={apps} />;
  }
}

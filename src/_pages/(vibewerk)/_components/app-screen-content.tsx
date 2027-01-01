"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";
import { useMemo } from "react";

import { AppSample } from "@/_pages/_components/samples/app-sample";

import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import type { Screen } from "./app-facts";
import type { Field } from "./fields";
import {
  ApprovalSample,
  InvoiceChatSample,
  ReminderSample,
  ScheduleChatSample,
} from "./sample-chat";
import { absencesOf, openJobs } from "./sample-data";
import { appSamples } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** What is inside the window of an app. */
export default function AppScreenContent({
  locale,
  screen,
  field,
  rows,
}: {
  locale: CountryLanguage;
  screen: Screen;
  field?: Field;
  rows?: number;
}): JSX.Element {
  const samples = useMemo(() => {
    const all = appSamples(
      samplesTranslation.scopedT(locale).t,
      locale,
      undefined,
      rows,
    );
    const { t: industriesT } = industriesTranslation.scopedT(locale);
    return field
      ? {
          ...all,
          projects: openJobs(industriesT, field),
          // The trade is the company of all other samples.
          timeOff:
            all.timeOff && field !== "trade"
              ? absencesOf(field, all.timeOff)
              : all.timeOff,
        }
      : all;
  }, [locale, field, rows]);
  switch (screen) {
    case "chat":
      return <InvoiceChatSample locale={locale} />;
    case "reminder":
      return <ReminderSample locale={locale} />;
    case "approval":
      return <ApprovalSample locale={locale} />;
    case "schedule":
      return <ScheduleChatSample locale={locale} />;
    default:
      return <AppSample sample={screen} samples={samples} locale={locale} />;
  }
}

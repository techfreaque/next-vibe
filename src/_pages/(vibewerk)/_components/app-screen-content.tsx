"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";
import { useMemo } from "react";

import { AppSample } from "@/_pages/_components/samples/app-sample";

import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import { APP_FACTS, type AppKey } from "./app-facts";
import type { Field } from "./fields";
import { InvoiceChatSample } from "./sample-chat";
import { openJobs } from "./sample-data";
import { appSamples } from "./samples/app-samples";
import { scopedTranslation as samplesTranslation } from "./samples/i18n";

/** What is inside the window of an app. */
export default function AppScreenContent({
  locale,
  appKey,
  field,
  rows,
}: {
  locale: CountryLanguage;
  appKey: AppKey;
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
    return {
      ...all,
      ...(field && { projects: openJobs(industriesT, field) }),
      ...(rows && {
        invoices: {
          ...all.invoices,
          invoices: all.invoices.invoices.slice(0, rows),
          total: rows,
        },
      }),
    };
  }, [locale, field, rows]);
  const { sample } = APP_FACTS[appKey];
  return sample === "chat" ? (
    <InvoiceChatSample locale={locale} open />
  ) : (
    <AppSample sample={sample} samples={samples} locale={locale} />
  );
}

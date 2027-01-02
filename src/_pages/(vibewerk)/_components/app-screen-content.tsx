"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";
import { useMemo } from "react";

import { AppSample } from "@/_pages/_components/samples/app-sample";

import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import type { Screen } from "./app-facts";
import type { Field } from "./fields";
import {
  ContractChatSample,
  FindingSample,
  InvoiceChatSample,
  ReminderSample,
  ScheduleChatSample,
} from "./sample-chat";
import {
  officeContracts,
  officeNews,
  openJobs,
  townHallAbsences,
  townHallBills,
} from "./sample-data";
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
    const { t: samplesT } = samplesTranslation.scopedT(locale);
    const all = appSamples(samplesT, locale, undefined, rows);
    const { t: industriesT } = industriesTranslation.scopedT(locale);
    switch (field) {
      case "townHall":
        return {
          ...all,
          projects: openJobs(industriesT, samplesT, field),
          bills: townHallBills(samplesT, all.bills),
          timeOff: all.timeOff && townHallAbsences(samplesT, all.timeOff),
        };
      case "security":
        return { ...all, projects: openJobs(industriesT, samplesT, field) };
      case "office": {
        // The messages name contracts a short list leaves out.
        const contracts = officeContracts(
          industriesT,
          appSamples(samplesT, locale).contracts,
        );
        return {
          ...all,
          contracts,
          notifications: officeNews(
            industriesT,
            locale,
            contracts.contracts,
            all.notifications,
          ),
        };
      }
      // The trade is the company of all other samples.
      default:
        return all;
    }
  }, [locale, field, rows]);
  switch (screen) {
    case "chat":
      return field === "office" ? (
        <ContractChatSample locale={locale} />
      ) : (
        <InvoiceChatSample locale={locale} />
      );
    case "reminder":
      return field === "security" ? (
        <FindingSample locale={locale} />
      ) : (
        <ReminderSample locale={locale} />
      );
    case "schedule":
      return <ScheduleChatSample locale={locale} />;
    default:
      return <AppSample sample={screen} samples={samples} locale={locale} />;
  }
}

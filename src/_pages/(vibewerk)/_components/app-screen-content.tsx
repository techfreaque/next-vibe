"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX } from "react";
import { useMemo } from "react";

import { AppSample } from "@/_pages/_components/samples/app-sample";
import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { EstimateStatus } from "@/payment/enum";

import type { Screen } from "./app-facts";
import type { Field } from "./fields";
import {
  ContractChatSample,
  FindingSample,
  InvoiceChatSample,
  ReminderSample,
  ScheduleChatSample,
} from "./sample-chat";
import { companySamples } from "./samples/app-samples";

/** The record the page talks about, by its place in the whole list. */
const SUBJECTS: Record<
  Field,
  { task: number; bill: number; contract: number }
> = {
  trade: { task: 0, bill: 0, contract: 0 },
  townHall: { task: 2, bill: 1, contract: 0 },
  office: { task: 0, bill: 0, contract: 2 },
  security: { task: 1, bill: 0, contract: 0 },
};

/** Lists with this one record, for a screen that has room for no more. */
function subjects(field: Field, locale: CountryLanguage): Partial<AppSamples> {
  const { quotes, projects, bills, contracts } = companySamples(field, locale);
  const { task, bill, contract } = SUBJECTS[field];
  // The quote that becomes the order is the first one the customer took.
  const accepted = quotes?.estimates.filter(
    ({ status }) => status === EstimateStatus.ACCEPTED,
  );
  return {
    quotes: quotes && {
      ...quotes,
      total: 1,
      estimates: accepted?.slice(0, 1) ?? [],
    },
    projects: projects && {
      ...projects,
      total: 1,
      tasks: projects.tasks.slice(task, task + 1),
    },
    bills: bills && {
      ...bills,
      totalCount: 1,
      bills: bills.bills.slice(bill, bill + 1),
    },
    contracts: contracts && {
      ...contracts,
      active: 1,
      contracts: contracts.contracts.slice(contract, contract + 1),
    },
  };
}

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
  const samples = useMemo((): AppSamples => {
    const all = companySamples(field ?? "trade", locale, rows);
    return rows === 1 ? { ...all, ...subjects(field ?? "trade", locale) } : all;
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

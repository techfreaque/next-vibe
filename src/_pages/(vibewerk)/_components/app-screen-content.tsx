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
import { useSampleRecords } from "./sample-company/open-companies";
import { companySamples, shortened } from "./samples/app-samples";
import { companyTexts } from "./samples/company-texts";

/** The record the page talks about: each by what it is, a contract by place. */
const SUBJECTS: Record<
  Field,
  { task: "wallbox" | "hall" | "cabinet"; bill?: string; contract: number }
> = {
  trade: { task: "wallbox", bill: "KN-5521", contract: 0 },
  townHall: { task: "cabinet", bill: "LL-0318", contract: 0 },
  office: { task: "wallbox", contract: 2 },
  security: { task: "hall", contract: 0 },
};

/** Lists with this one record, for a screen that has room for no more. */
function subjects(
  field: Field,
  locale: CountryLanguage,
  { quotes, projects, bills, contracts }: AppSamples,
): Partial<AppSamples> {
  const { task, bill, contract } = SUBJECTS[field];
  const taskTitle = companyTexts(field, locale)(`tasks.${task}`);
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
      tasks: projects.tasks.filter(({ title }) => title === taskTitle),
    },
    bills: bills && {
      ...bills,
      totalCount: 1,
      bills: bills.bills
        .filter(({ billNumber }) => bill === undefined || billNumber === bill)
        .slice(0, 1),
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
  const company = field ?? "trade";
  // What the visitor did in the program shows on the page too.
  const live = useSampleRecords(company, locale);
  const samples = useMemo((): AppSamples => {
    const all = live ?? companySamples(company, locale);
    return {
      ...(rows === undefined ? all : shortened(all, rows)),
      ...(rows === 1 && subjects(company, locale, all)),
    };
  }, [live, locale, company, rows]);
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

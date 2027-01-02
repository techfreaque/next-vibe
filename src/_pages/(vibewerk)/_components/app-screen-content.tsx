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
import { companySamples, firstRows, shortened } from "./samples/app-samples";
import { companyTexts } from "./samples/company-texts";
import { withSale } from "./samples/sale";

/** What the page talks about, in each list that is longer than its place. */
const SUBJECTS: Record<
  Field,
  {
    task: "wallbox" | "hall" | "cabinet";
    bill?: string;
    contract: "care" | "phone";
  }
> = {
  trade: { task: "wallbox", bill: "KN-5521", contract: "care" },
  townHall: { task: "cabinet", bill: "LL-0318", contract: "care" },
  office: { task: "wallbox", contract: "phone" },
  security: { task: "hall", contract: "care" },
};

/** The first rows. The last one gives way to the subject if it comes later. */
function withSubject<T>(
  list: readonly T[],
  rows: number,
  isSubject: (row: T) => boolean,
): T[] {
  const at = list.findIndex(isSubject);
  return at < rows
    ? list.slice(0, rows)
    : [...list.slice(0, rows - 1), ...list.slice(at, at + 1)];
}

/** Short lists that still show what the page talks about. */
function shortLists(
  all: AppSamples,
  rows: number,
  field: Field,
  locale: CountryLanguage,
): AppSamples {
  const { quotes, projects, bills, contracts } = all;
  const { task, bill, contract } = SUBJECTS[field];
  const t = companyTexts(field, locale);
  const taskTitle = t(`tasks.${task}`);
  const contractTitle = t(`contracts.${contract}`);
  const chosen: AppSamples = {
    ...all,
    quotes: quotes && {
      ...quotes,
      // The quote that becomes the order is the first one the customer took.
      estimates: withSubject(
        quotes.estimates,
        rows,
        ({ status }) => status === EstimateStatus.ACCEPTED,
      ),
    },
    projects: {
      ...projects,
      tasks: withSubject(
        projects.tasks,
        rows,
        ({ title }) => title === taskTitle,
      ),
    },
    bills: {
      ...bills,
      bills: withSubject(
        bills.bills,
        rows,
        ({ billNumber }) => billNumber === bill,
      ),
    },
    contracts: {
      ...contracts,
      contracts: withSubject(
        contracts.contracts,
        rows,
        ({ title }) => title === contractTitle,
      ),
    },
  };
  return shortened(chosen, rows);
}

/** What is inside the window of an app. */
export default function AppScreenContent({
  locale,
  screen,
  field,
  rows,
  sale,
}: {
  locale: CountryLanguage;
  screen: Screen;
  field?: Field;
  rows?: number;
  sale?: boolean;
}): JSX.Element {
  const company = field ?? "trade";
  // What the visitor did in the program shows on the page too.
  const live = useSampleRecords(company, locale);
  const samples = useMemo((): AppSamples => {
    const all = live ?? companySamples(company, locale);
    if (rows === undefined) {
      return all;
    }
    return sale
      ? firstRows(withSale(all, company, locale), rows)
      : shortLists(all, rows, company, locale);
  }, [live, locale, company, rows, sale]);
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

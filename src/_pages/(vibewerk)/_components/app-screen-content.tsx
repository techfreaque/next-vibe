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
import { companySamples, firstRows } from "./samples/app-samples";
import { companyTexts } from "./samples/company-texts";
import { withSale } from "./samples/sale";
import { type AppStep, atStep, withThese } from "./samples/steps";

/** What the page talks about, in each list that is longer than its place. */
const SUBJECTS: Record<
  Field,
  {
    task: "wallbox" | "hall" | "cabinet";
    supplier?: "kabel" | "licht";
    contract: "care" | "phone";
  }
> = {
  trade: { task: "wallbox", supplier: "kabel", contract: "care" },
  townHall: { task: "cabinet", supplier: "licht", contract: "care" },
  office: { task: "wallbox", contract: "phone" },
  security: { task: "hall", contract: "care" },
};

/** Short lists that still show what the page talks about. */
function shortLists(
  all: AppSamples,
  rows: number,
  field: Field,
  locale: CountryLanguage,
): AppSamples {
  const { quotes, projects, bills, purchasing, contracts } = all;
  // Its last step is the invoice of the quote in the first one.
  const { invoices } = withSale(all, field, locale);
  const { task, supplier, contract } = SUBJECTS[field];
  const t = companyTexts(field, locale);
  const taskTitle = t(`tasks.${task}`);
  const supplierName = supplier && t(`names.${supplier}`);
  const contractTitle = t(`contracts.${contract}`);
  const chosen: AppSamples = {
    ...all,
    quotes: quotes && {
      ...quotes,
      // The quote that becomes the order is the first one the customer took.
      estimates: withThese(
        quotes.estimates,
        rows,
        ({ status }) => status === EstimateStatus.ACCEPTED,
      ),
    },
    projects: {
      ...projects,
      tasks: withThese(
        projects.tasks,
        rows,
        ({ title }) => title === taskTitle,
      ),
    },
    invoices: {
      ...invoices,
      invoices: withThese(
        invoices.invoices,
        rows,
        (row) => row === invoices.invoices[0],
        ({ isOverdue }) => isOverdue,
      ),
    },
    bills: {
      ...bills,
      bills: withThese(
        bills.bills,
        rows,
        (row) => row.supplierName === supplierName,
      ),
    },
    purchasing: {
      ...purchasing,
      result: withThese(
        purchasing.result,
        rows,
        ({ vendorName }) => vendorName === supplierName,
      ),
    },
    contracts: {
      ...contracts,
      contracts: withThese(
        contracts.contracts,
        rows,
        ({ title }) => title === contractTitle,
      ),
    },
  };
  return firstRows(chosen, rows);
}

/** What is inside the window of an app. */
export default function AppScreenContent({
  locale,
  screen,
  field,
  about,
  rows,
  sale,
}: {
  locale: CountryLanguage;
  screen: Screen;
  field?: Field;
  about?: AppStep;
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
    if (sale) {
      return firstRows(withSale(all, company, locale), rows);
    }
    return about
      ? firstRows(atStep(all, about, rows, company, locale), rows)
      : shortLists(all, rows, company, locale);
  }, [about, live, locale, company, rows, sale]);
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

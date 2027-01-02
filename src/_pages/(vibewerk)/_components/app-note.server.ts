import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation as appsTranslation } from "../apps/i18n";
import type { AppKey } from "./app-facts";
import { countryFacts } from "./country-facts";
import { type DeskNote, deskNotes } from "./notes";
import type { SampleJob } from "./sample-company/jobs";
import { newSupplierPhone } from "./samples/app-samples";

/** The small job each app is tried out with. An app without one shows none. */
const APP_JOBS: Partial<Record<AppKey, SampleJob>> = {
  accounting: "handover",
  aiChat: "reminder",
  bank: "payment",
  bills: "payBill",
  businessDocuments: "cash",
  contacts: "newNumber",
  contracts: "cancel",
  crm: "nextCall",
  expenses: "expense",
  hr: "leave",
  inventory: "cable",
  products: "price",
  projects: "logHours",
  purchasing: "delivery",
  sales: "quoteToInvoice",
  tax: "vatReturn",
};

/** Jobs that lie on no desk, only on the page of their app. */
const ONLY_THERE = [
  "cancel",
  "cash",
  "delivery",
  "expense",
  "handover",
  "logHours",
  "newNumber",
  "nextCall",
  "payBill",
  "price",
  "vatReturn",
] as const satisfies readonly SampleJob[];

/** The note on the page of an app. A job from a desk keeps its words. */
export function readAppNote(
  locale: CountryLanguage,
  app: AppKey,
): DeskNote | undefined {
  const own = APP_JOBS[app];
  const { books, vat } = countryFacts(locale).duties;
  // The files for the accountant and for the tax office are German ones.
  if (
    (own === "handover" && books !== "DE_HGB") ||
    (own === "vatReturn" && vat !== "DE_USTVA")
  ) {
    return undefined;
  }
  const { t } = appsTranslation.scopedT(locale);
  return [
    ...deskNotes(locale, "start"),
    ...deskNotes(locale, "trade"),
    ...ONLY_THERE.map((job) => ({
      job,
      text: t(`notes.${job}.text`, { phone: newSupplierPhone(locale) }),
      done: t(`notes.${job}.done`),
    })),
  ].find(({ job }) => job === own);
}

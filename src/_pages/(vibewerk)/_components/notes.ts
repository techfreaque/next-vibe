import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "../i18n";
import type { Field } from "./fields";
import type { SampleJob } from "./sample-company/jobs";

/** The desk of the start page, or the one of a trade on its own page. */
export type DeskOf = "start" | Field;

/** What lies on each desk, in the order of its day. */
const NOTES = {
  start: ["reminder", "payment", "cable", "leave"],
  trade: ["signOff", "extra", "hours", "quoteToInvoice"],
  townHall: ["key", "payment", "cable", "quoteToInvoice"],
  office: ["cancel", "reminder", "quoteToInvoice", "cable"],
  security: ["finding", "quoteToInvoice", "payment", "cable"],
} as const satisfies Record<DeskOf, readonly SampleJob[]>;

export interface DeskNote {
  job: SampleJob;
  text: string;
  done: string;
}

/** The notes of a desk in the words of its day. */
export function deskNotes(locale: CountryLanguage, of: DeskOf): DeskNote[] {
  const { t } = scopedTranslation.scopedT(locale);
  const desks: Record<DeskOf, DeskNote[]> = {
    start: NOTES.start.map((job) => ({
      job,
      text: t(`desk.companies.start.notes.${job}.text`),
      done: t(`desk.companies.start.notes.${job}.done`),
    })),
    trade: NOTES.trade.map((job) => ({
      job,
      text: t(`desk.companies.trade.notes.${job}.text`),
      done: t(`desk.companies.trade.notes.${job}.done`),
    })),
    townHall: NOTES.townHall.map((job) => ({
      job,
      text: t(`desk.companies.townHall.notes.${job}.text`),
      done: t(`desk.companies.townHall.notes.${job}.done`),
    })),
    office: NOTES.office.map((job) => ({
      job,
      text: t(`desk.companies.office.notes.${job}.text`),
      done: t(`desk.companies.office.notes.${job}.done`),
    })),
    security: NOTES.security.map((job) => ({
      job,
      text: t(`desk.companies.security.notes.${job}.text`),
      done: t(`desk.companies.security.notes.${job}.done`),
    })),
  };
  return desks[of];
}

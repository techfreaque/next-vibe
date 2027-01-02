import type { AppKey } from "../app-facts";
import type { Field } from "../fields";

/** What a visitor can finish in the sample company. */
export const SAMPLE_JOBS = [
  "reminder",
  "payment",
  "cable",
  "leave",
  "quoteToInvoice",
] as const;
export type SampleJob = (typeof SAMPLE_JOBS)[number];

/** The app a job is done in. */
export const JOB_APPS: Record<SampleJob, AppKey> = {
  reminder: "aiChat",
  payment: "bank",
  cable: "inventory",
  leave: "hr",
  quoteToInvoice: "sales",
};

/** The jobs each company has the records for. */
export const COMPANY_JOBS: Record<Field, readonly SampleJob[]> = {
  trade: ["reminder", "payment", "cable", "leave", "quoteToInvoice"],
  townHall: [],
  office: [],
  security: [],
};

import type { AppKey } from "../app-facts";
import type { Field } from "../fields";

/** What a visitor can finish in the sample company. */
export const SAMPLE_JOBS = [
  "reminder",
  "payment",
  "cable",
  "leave",
  "quoteToInvoice",
  "hours",
  "signOff",
  "extra",
  "logHours",
  "handover",
  "cash",
  "payBill",
  "expense",
  "delivery",
  "cancel",
  "price",
  "nextCall",
  "newNumber",
] as const;
export type SampleJob = (typeof SAMPLE_JOBS)[number];

/** The app a job is done in. */
export const JOB_APPS: Record<SampleJob, AppKey> = {
  reminder: "aiChat",
  payment: "bank",
  cable: "inventory",
  leave: "hr",
  quoteToInvoice: "sales",
  hours: "projects",
  signOff: "projects",
  extra: "sales",
  logHours: "projects",
  handover: "accounting",
  cash: "businessDocuments",
  payBill: "bills",
  expense: "expenses",
  delivery: "purchasing",
  cancel: "contracts",
  price: "products",
  nextCall: "crm",
  newNumber: "contacts",
};

/** What every company does. */
const DAILY: readonly SampleJob[] = [
  "reminder",
  "payment",
  "cable",
  "leave",
  "quoteToInvoice",
];

/** The jobs each company has the records for. */
export const COMPANY_JOBS: Record<Field, readonly SampleJob[]> = {
  trade: SAMPLE_JOBS,
  townHall: DAILY,
  office: DAILY,
  security: DAILY,
};

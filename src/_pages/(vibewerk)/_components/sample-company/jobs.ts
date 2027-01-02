import type { AppKey } from "../app-facts";
import type { Field } from "../fields";

/** How many people work in each company, the boss included. */
export const TEAM: Record<Field, number> = {
  trade: 12,
  townHall: 11,
  office: 7,
  security: 9,
};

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
  "vatReturn",
  "cash",
  "payBill",
  "expense",
  "delivery",
  "cancel",
  "price",
  "nextCall",
  "newNumber",
  "key",
  "finding",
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
  vatReturn: "tax",
  cash: "businessDocuments",
  payBill: "bills",
  expense: "expenses",
  delivery: "purchasing",
  cancel: "contracts",
  price: "products",
  nextCall: "crm",
  newNumber: "contacts",
  key: "projects",
  finding: "aiChat",
};

/** Only a town lends out its hall, and only these people look after accounts. */
const ELSEWHERE: readonly SampleJob[] = ["key", "finding"];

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
  trade: SAMPLE_JOBS.filter((job) => !ELSEWHERE.includes(job)),
  townHall: [...DAILY, "key"],
  office: [...DAILY, "cancel"],
  security: [...DAILY, "finding"],
};

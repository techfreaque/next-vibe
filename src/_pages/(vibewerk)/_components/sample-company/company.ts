import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { answerInBrowser } from "next-vibe/unified-ui/hooks/browser-routes";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";

import type { Field } from "../fields";
import { type Business, business, samplesOf } from "../samples/app-samples";
import { settled } from "../samples/settled";
import type { SampleJob } from "./jobs";
import { routesOf } from "./routes";

/** The records of one invented company, and who works in it. */
export interface SampleCompany {
  readonly field: Field;
  readonly locale: CountryLanguage;
  readonly user: JwtPrivatePayloadType;
  readonly companyId: string;
  /** Names and titles in the sample records. */
  readonly t: Business["t"];
  /** What its records are made of: prices, VAT, and all that was billed. */
  readonly books: Business["books"];
  readonly shop: Business["shop"];
  readonly ledger: Business["ledger"];
  /** Always new objects: a screen redraws only what is not the same any more. */
  readonly records: AppSamples;
  change: (next: Partial<AppSamples>) => void;
  onChange: (listener: () => void) => () => void;
  isDone: (job: SampleJob) => boolean;
  /** Says that a job is done, each time somebody does it. */
  finish: (job: SampleJob) => void;
  /** The visitor took it back, so it waits again. */
  reopen: (job: SampleJob) => void;
  onFinish: (listener: (job: SampleJob) => void) => () => void;
}

let hired = 0;

/**
 * Somebody signed in, or the app would hide its buttons. Every company has its
 * own person, and the page answers all of their calls itself (browser-routes).
 */
function hire(): JwtPrivatePayloadType {
  hired += 1;
  const number = String(hired).padStart(12, "0");
  return {
    isPublic: false,
    id: `00000000-0000-4000-9000-${number}`,
    leadId: `00000000-0000-4000-9001-${number}`,
    roles: [UserRole.CUSTOMER],
  };
}

export function createSampleCompany(
  field: Field,
  locale: CountryLanguage,
): SampleCompany {
  const own = business(field, locale);
  let records = samplesOf(own);
  const readers = new Set<() => void>();
  const done = new Set<SampleJob>();
  const listeners = new Set<(job: SampleJob) => void>();
  const user = hire();
  const company: SampleCompany = {
    field,
    locale,
    user,
    companyId: records.settings.id,
    t: own.t,
    books: own.books,
    shop: own.shop,
    ledger: own.ledger,
    get records() {
      return records;
    },
    change: (next) => {
      records = settled({ ...records, ...next }, locale);
      for (const reader of readers) {
        reader();
      }
    },
    onChange: (reader) => {
      readers.add(reader);
      return () => readers.delete(reader);
    },
    isDone: (job) => done.has(job),
    finish: (job) => {
      done.add(job);
      for (const listener of listeners) {
        listener(job);
      }
    },
    reopen: (job) => done.delete(job),
    onFinish: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  answerInBrowser(user, routesOf(company));
  return company;
}

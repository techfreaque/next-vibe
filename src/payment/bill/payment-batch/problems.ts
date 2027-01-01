/**
 * Everything a careful bookkeeper would say about paying supplier bills. The
 * one list of reasons for the payment plan, the run form, the run and the
 * server that refuses it. A check says "all fine" only when it finds none.
 * Client-safe; `check-payments.ts` collects the facts.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { z } from "zod";

import {
  isBankingDay,
  nextBankingDay,
  previousBankingDay,
} from "../../payment-terms/banking-day";
import type { EarlyDiscount } from "../../payment-terms/early-discount";
import {
  isOpenPaymentRun,
  PaymentBatchStatusDB,
  type PaymentRunStage,
} from "./enum";
import { scopedTranslation } from "./i18n";

/** In the order somebody has to solve them. Every one keeps the money back. */
export const PAYMENT_PROBLEMS = [
  "otherRun",
  "paid",
  "alreadyPaid",
  "held",
  "notApproved",
  "noAccount",
  "invalidAccount",
  "ownAccount",
  "sharedAccount",
  "newAccount",
  "unsavedAccount",
  "unreviewedAccount",
  "tooMuch",
  "discountOver",
] as const;

/** What somebody should know before the money goes. None of them stops it. */
export const PAYMENT_WARNINGS = [
  "dayOver",
  "bankClosed",
  "late",
  "overdue",
  "discountMissed",
  "discountLost",
  "discountUnused",
  "partOnly",
  "duplicate",
  "sharedConfirmed",
] as const;
type PaymentWarningKind = (typeof PAYMENT_WARNINGS)[number];

/**
 * Warnings that may be fine as they are: somebody says "that is right" and is
 * noted with the day. The others go once the day or the run is changed.
 */
export const ACCEPTABLE_WARNINGS = [
  "sharedConfirmed",
  "overdue",
  "late",
  "discountMissed",
  "discountLost",
  "discountUnused",
  "partOnly",
  "duplicate",
] as const satisfies readonly PaymentWarningKind[];
export type AcceptableWarning = (typeof ACCEPTABLE_WARNINGS)[number];

export interface WarningAcceptance {
  confirmedBy?: string;
  confirmedOn?: string;
}

export type PaymentProblemKind =
  | (typeof PAYMENT_PROBLEMS)[number]
  | PaymentWarningKind;

export const paymentProblemSchema = z.object({
  kind: z.enum([...PAYMENT_PROBLEMS, ...PAYMENT_WARNINGS]),
  /** The suppliers with the same account. */
  names: z.array(z.string()).optional(),
  /** The run the bill is already in. */
  batchId: z.uuid().optional(),
  batchNumber: z.string().optional(),
  /** What the run pays beyond the open amount, and what is open. */
  tooMuch: z.string().optional(),
  open: z.string().optional(),
  /** What the run pays when that is less than the open amount. */
  amount: z.string().optional(),
  /** The early-payment discount it is about, and its last day. */
  discount: z.string().optional(),
  until: z.iso.date().optional(),
  due: z.iso.date().optional(),
  /** The day the money leaves. */
  day: z.iso.date().optional(),
  /** The pay day that solves it. */
  payBy: z.iso.date().optional(),
  /** Who confirmed that two suppliers share an account; older ones are unknown. */
  confirmedBy: z.string().optional(),
  confirmedOn: z.string().optional(),
  /** Somebody said this warning is right as it is. */
  accepted: z.boolean().optional(),
  /** The bill this one may repeat. */
  otherBillId: z.uuid().optional(),
  otherBill: z.string().optional(),
});
export type PaymentProblem = z.infer<typeof paymentProblemSchema>;

/** Nothing left to do: confirmed by a named person. */
export function isSettled(problem: PaymentProblem): boolean {
  return (
    problem.accepted === true ||
    (problem.kind === "sharedConfirmed" && problem.confirmedBy !== undefined)
  );
}

/** A reason with the bill it is about. */
export const billProblemSchema = z.object({
  billId: z.uuid(),
  billNumber: z.string().nullable(),
  supplierName: z.string(),
  problem: paymentProblemSchema,
});

export const PAYMENT_PROBLEM_KEYS = {
  otherRun: "problems.otherRun",
  paid: "problems.paid",
  alreadyPaid: "problems.alreadyPaid",
  held: "problems.held",
  notApproved: "problems.notApproved",
  noAccount: "problems.noAccount",
  invalidAccount: "problems.invalidAccount",
  ownAccount: "problems.ownAccount",
  sharedAccount: "problems.sharedAccount",
  newAccount: "problems.newAccount",
  unsavedAccount: "problems.unsavedAccount",
  unreviewedAccount: "problems.unreviewedAccount",
  tooMuch: "problems.tooMuch",
  discountOver: "problems.discountOver",
  dayOver: "payDay.over",
  bankClosed: "problems.bankClosed",
  late: "problems.late",
  overdue: "problems.overdue",
  discountMissed: "problems.discountMissed",
  discountLost: "problems.discountLost",
  discountUnused: "problems.discountUnused",
  partOnly: "problems.partOnly",
  duplicate: "problems.duplicate",
  sharedConfirmed: "problems.sharedConfirmed",
} as const satisfies Record<PaymentProblemKind, string>;

/** What removes a problem; each one is one button, the same everywhere. */
export type PaymentSolution =
  | "account"
  | "addAccount"
  | "audit"
  | "bill"
  | "day"
  | "edit"
  | "otherBill"
  | "run"
  | "schedule"
  | "update";

export const PAYMENT_SOLUTIONS = {
  otherRun: "run",
  paid: "update",
  alreadyPaid: "bill",
  held: "schedule",
  notApproved: "bill",
  noAccount: "addAccount",
  invalidAccount: "account",
  ownAccount: "account",
  sharedAccount: "account",
  newAccount: "update",
  unsavedAccount: "addAccount",
  unreviewedAccount: "audit",
  tooMuch: "update",
  discountOver: "update",
  dayOver: "day",
  bankClosed: "day",
  late: "day",
  overdue: "bill",
  discountMissed: "day",
  discountLost: "bill",
  discountUnused: "edit",
  partOnly: "bill",
  duplicate: "otherBill",
  sharedConfirmed: "account",
} as const satisfies Record<PaymentProblemKind, PaymentSolution>;

export const PAYMENT_SOLUTION_KEYS = {
  account: "problems.solve.account",
  addAccount: "problems.solve.addAccount",
  audit: "problems.solve.audit",
  bill: "problems.solve.bill",
  day: "problems.solve.day",
  edit: "problems.solve.edit",
  otherBill: "problems.solve.otherBill",
  run: "problems.solve.run",
  schedule: "problems.solve.schedule",
  update: "problems.solve.update",
} as const satisfies Record<PaymentSolution, string>;

/**
 * What keeps a run from being saved. An account may still be reviewed or saved
 * with the supplier while the run waits; approval and bank file refuse it
 * until then.
 */
export function savingProblems(
  problems: readonly PaymentProblem[],
): PaymentProblem[] {
  return problems.filter(
    ({ kind }) => kind !== "unreviewedAccount" && kind !== "unsavedAccount",
  );
}

/** The sentence every screen and every refusal uses for a problem. */
export function paymentProblemText(
  problem: PaymentProblem,
  currency: string,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = scopedTranslation.scopedT(locale);
  const money = (amount: string | undefined): string =>
    formatMoney(amount ?? "0", currency, locale);
  const date = (day: string | undefined): string =>
    day ? formatDocDate(day, locale) : "";
  const key =
    problem.kind === "sharedConfirmed" && !problem.confirmedBy
      ? "problems.sharedConfirmedUnknown"
      : PAYMENT_PROBLEM_KEYS[problem.kind];
  return t(key, {
    names: problem.names?.join(", ") ?? "",
    batchNumber: problem.batchNumber ?? "",
    tooMuch: money(problem.tooMuch),
    open: money(problem.open),
    discount: money(problem.discount),
    until: date(problem.until),
    amount: money(problem.amount),
    due: date(problem.due),
    day: date(problem.day),
    payBy: date(problem.payBy),
    confirmedBy: problem.confirmedBy ?? "",
    confirmedOn: date(problem.confirmedOn),
    otherBill: problem.otherBill ?? "",
  });
}

/** The run that is going to pay a bill, as every screen gets it. */
export const payingRunSchema = z.object({
  batchId: z.uuid(),
  batchNumber: z.string(),
  status: z.enum(PaymentBatchStatusDB),
});
export type PayingRunOut = z.infer<typeof payingRunSchema>;

export interface PaymentFacts {
  /** The account the money would go to. */
  iban: string | null;
  isValidIban: boolean;
  isOwnAccount: boolean;
  sharedWith: readonly string[];
  /** The account changed and nobody has reviewed the change. */
  isUnreviewed: boolean;
  /** The supplier's account today; null when none is saved. */
  supplierIban: string | null;
  isApproved: boolean;
  hasReceipt: boolean;
  isHeld: boolean;
  amountCents: number;
  openCents: number;
  otherRun: { batchId: string; batchNumber: string } | null;
  /** The discount the payment keeps back too late. */
  lostDiscount: EarlyDiscount | null;
}

/** No bank pays into the past: a day that is over becomes today. */
export function bankPayDay(day: string, today: string): string {
  return day < today ? today : day;
}

/** A run that still has to go to the bank, for a day that is already over. */
export function isPayDayOver(
  run: { status: PaymentRunStage; requestedExecutionDate: string },
  today: string,
): boolean {
  return isOpenPaymentRun(run.status) && run.requestedExecutionDate < today;
}

const decimal = (cents: number): string => (cents / 100).toFixed(2);

export function paymentProblems(facts: PaymentFacts): PaymentProblem[] {
  const isPaid = facts.openCents <= 0;
  const hasAccount = facts.iban !== null;
  const found: Record<(typeof PAYMENT_PROBLEMS)[number], boolean> = {
    otherRun: facts.otherRun !== null,
    paid: isPaid,
    alreadyPaid: !isPaid && facts.hasReceipt,
    held: !isPaid && facts.isHeld,
    notApproved: !isPaid && !facts.isApproved,
    noAccount: !hasAccount,
    invalidAccount: hasAccount && !facts.isValidIban,
    ownAccount: facts.isOwnAccount,
    sharedAccount: facts.sharedWith.length > 0,
    newAccount:
      hasAccount &&
      facts.supplierIban !== null &&
      facts.supplierIban !== facts.iban,
    unsavedAccount:
      facts.isValidIban && !facts.isOwnAccount && facts.supplierIban === null,
    unreviewedAccount: facts.isUnreviewed,
    tooMuch: !isPaid && facts.amountCents > facts.openCents,
    discountOver: !isPaid && facts.lostDiscount !== null,
  };
  // A bill that is paid or on its way elsewhere needs no better account, and
  // an old account goes once the supplier's new one is taken over.
  const shown = PAYMENT_PROBLEMS.filter((kind) => found[kind]);
  const relevant =
    found.otherRun || found.paid || found.alreadyPaid
      ? shown.slice(0, 1)
      : found.newAccount
        ? shown.filter(
            (kind) =>
              kind !== "ownAccount" &&
              kind !== "sharedAccount" &&
              kind !== "unreviewedAccount",
          )
        : shown;
  return relevant.map((kind) => ({
    kind,
    ...(kind === "sharedAccount" ? { names: [...facts.sharedWith] } : {}),
    ...(kind === "otherRun" && facts.otherRun ? facts.otherRun : {}),
    ...(kind === "tooMuch"
      ? {
          tooMuch: decimal(facts.amountCents - facts.openCents),
          open: decimal(facts.openCents),
        }
      : {}),
    ...(kind === "discountOver" && facts.lostDiscount
      ? {
          discount: decimal(facts.lostDiscount.cents),
          until: facts.lostDiscount.until,
        }
      : {}),
  }));
}

export interface PaymentDay {
  payDay: string;
  today: string;
  currency: string;
}

/** What is odd about the day a run pays, whatever it pays. */
export function payDayWarnings({
  payDay,
  today,
  currency,
}: PaymentDay): PaymentProblem[] {
  const payBy = nextBankingDay(bankPayDay(payDay, today), currency);
  if (payDay < today) {
    return [{ kind: "dayOver", day: payDay, payBy }];
  }
  return isBankingDay(payDay, currency)
    ? []
    : [{ kind: "bankClosed", day: payDay, payBy }];
}

export interface PaymentWarningFacts {
  amountCents: number;
  openCents: number;
  dueDate: string | null;
  /** What the terms give on the open amount. */
  discount: EarlyDiscount | null;
  /** The payment already keeps the discount back. */
  keepsDiscount: boolean;
  /** Suppliers with the same account, once somebody confirmed that. */
  confirmedShared: {
    names: string[];
    confirmedBy?: string;
    confirmedOn?: string;
  } | null;
  duplicate: { otherBillId: string; otherBill: string } | null;
  /** What somebody already called right for this bill. */
  accepted?: Partial<Record<AcceptableWarning, WarningAcceptance>>;
}

/** What somebody should know about one payment that nothing keeps back. */
export function paymentWarnings(
  facts: PaymentWarningFacts,
  { payDay, today, currency }: PaymentDay,
): PaymentProblem[] {
  const day = nextBankingDay(bankPayDay(payDay, today), currency);
  const earliest = nextBankingDay(today, currency);
  /** A deadline this pay day misses, and the day that would keep it. */
  const missed = (deadline: string): { payBy: string | undefined } | null => {
    const last = nextBankingDay(deadline, currency);
    if (day <= last) {
      return null;
    }
    const inTime = previousBankingDay(deadline, currency);
    const payBy = inTime > earliest ? inTime : earliest;
    return { payBy: payBy < day ? payBy : undefined };
  };
  const found: PaymentProblem[] = [];
  const { dueDate, discount, duplicate } = facts;
  const late = dueDate ? missed(dueDate) : null;
  if (dueDate && late) {
    found.push({
      kind: late.payBy ? "late" : "overdue",
      due: dueDate,
      day,
      ...late,
    });
  }
  if (discount && !facts.keepsDiscount) {
    const lost = missed(discount.until);
    const named = { discount: decimal(discount.cents), until: discount.until };
    if (!lost) {
      if (facts.amountCents > facts.openCents - discount.cents) {
        found.push({ kind: "discountUnused", ...named });
      }
    } else if (
      lost.payBy &&
      lost.payBy <= nextBankingDay(discount.until, currency)
    ) {
      found.push({ kind: "discountMissed", ...named, ...lost });
    } else if (!late) {
      found.push({ kind: "discountLost", ...named });
    }
  }
  const settled =
    facts.amountCents + (facts.keepsDiscount ? (discount?.cents ?? 0) : 0);
  if (settled < facts.openCents) {
    found.push({
      kind: "partOnly",
      amount: decimal(facts.amountCents),
      open: decimal(facts.openCents),
    });
  }
  if (duplicate) {
    found.push({ kind: "duplicate", ...duplicate });
  }
  if (facts.confirmedShared) {
    found.push({ kind: "sharedConfirmed", ...facts.confirmedShared });
  }
  return found.map((problem) => {
    const kind = ACCEPTABLE_WARNINGS.find((known) => known === problem.kind);
    // The shared account is noted on the company, not on one bill.
    const acceptance =
      kind && kind !== "sharedConfirmed" ? facts.accepted?.[kind] : undefined;
    return acceptance ? { ...problem, ...acceptance, accepted: true } : problem;
  });
}

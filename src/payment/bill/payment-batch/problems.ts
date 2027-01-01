/**
 * What can be wrong with paying one supplier bill. The one list of rules for
 * the payment plan, the run form, the run and the server that refuses it.
 * Client-safe; `check-payments.ts` collects the facts.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { z } from "zod";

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
export type PaymentProblemKind = (typeof PAYMENT_PROBLEMS)[number];

export const paymentProblemSchema = z.object({
  kind: z.enum(PAYMENT_PROBLEMS),
  /** The suppliers with the same account. */
  names: z.array(z.string()).optional(),
  /** The run the bill is already in. */
  batchId: z.uuid().optional(),
  batchNumber: z.string().optional(),
  /** What the run pays beyond the open amount, and what is open. */
  tooMuch: z.string().optional(),
  open: z.string().optional(),
  /** The discount the run keeps back although its last day is over. */
  discount: z.string().optional(),
  until: z.iso.date().optional(),
});
export type PaymentProblem = z.infer<typeof paymentProblemSchema>;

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
} as const satisfies Record<PaymentProblemKind, string>;

/** What removes a problem; each one is one button, the same everywhere. */
export type PaymentSolution =
  | "account"
  | "addAccount"
  | "audit"
  | "bill"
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
} as const satisfies Record<PaymentProblemKind, PaymentSolution>;

export const PAYMENT_SOLUTION_KEYS = {
  account: "problems.solve.account",
  addAccount: "problems.solve.addAccount",
  audit: "problems.solve.audit",
  bill: "problems.solve.bill",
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
  return t(PAYMENT_PROBLEM_KEYS[problem.kind], {
    names: problem.names?.join(", ") ?? "",
    batchNumber: problem.batchNumber ?? "",
    tooMuch: money(problem.tooMuch),
    open: money(problem.open),
    discount: money(problem.discount),
    until: problem.until ? formatDocDate(problem.until, locale) : "",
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
  const found: Record<PaymentProblemKind, boolean> = {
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

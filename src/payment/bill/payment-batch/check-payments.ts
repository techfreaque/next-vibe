import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { findUnreviewedPaymentIbans } from "@/finance/audit-controls/payment-iban";
import { companyPaymentSettings } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import type { EarlyDiscount } from "../../payment-terms/early-discount";
import { readBillDuplicates } from "../shared/duplicates";
import {
  paymentBatches,
  paymentBatchItems,
  type PaymentBatchStatusValue,
} from "./db";
import { isOpenPaymentRun, payingRunTextKey } from "./enum";
import { scopedTranslation } from "./i18n";
import { loadBillOpenSnapshots, unpaidRunCents } from "./model";
import {
  type PaymentDay,
  type PaymentFacts,
  type PaymentProblem,
  paymentProblems,
  type PaymentWarningFacts,
  paymentWarnings,
} from "./problems";
import { amountToCents, isValidIban, normalizeIban } from "./sepa-pain001";

/** One bill somebody wants to pay, and to which account. */
export interface PaymentToCheck extends Pick<
  PaymentFacts,
  | "iban"
  | "supplierIban"
  | "isApproved"
  | "hasReceipt"
  | "isHeld"
  | "amountCents"
  | "openCents"
  | "otherRun"
> {
  lostDiscount?: EarlyDiscount | null;
  billId: string;
  billNumber: string;
  supplierName: string;
  vendorId: string | null;
}

/** The run that is going to pay a bill. */
export interface PayingRun {
  batchId: string;
  batchNumber: string;
  status: PaymentBatchStatusValue;
  executionDate: string;
  amountCents: number;
  iban: string;
  bic: string | null;
}

/**
 * The run that pays each of these bills, by bill: one that is still open, or
 * one whose bank file is out and whose part the books have not settled yet.
 * The one answer to "is this bill already on its way?".
 */
export async function findPayingRuns(
  tx: LedgerTransaction,
  companyId: string,
  /** What is open on each bill, in cents. */
  openCents: ReadonlyMap<string, number>,
  /** A run that is being changed or paid: its own bills are not in the way. */
  exceptRunId?: string,
): Promise<Map<string, PayingRun>> {
  if (openCents.size === 0) {
    return new Map();
  }
  const rows = await tx
    .select({
      billId: paymentBatchItems.billId,
      batchId: paymentBatches.id,
      batchNumber: paymentBatches.batchNumber,
      status: paymentBatches.status,
      executionDate: paymentBatches.requestedExecutionDate,
      amount: paymentBatchItems.amount,
      billOpenAmountAtPrep: paymentBatchItems.billOpenAmountAtPrep,
      iban: paymentBatchItems.creditorIban,
      bic: paymentBatchItems.creditorBic,
    })
    .from(paymentBatchItems)
    .innerJoin(paymentBatches, eq(paymentBatches.id, paymentBatchItems.batchId))
    .where(
      and(
        eq(paymentBatchItems.companyId, companyId),
        inArray(paymentBatchItems.billId, [...openCents.keys()]),
        ne(paymentBatches.status, "CANCELLED"),
        exceptRunId ? ne(paymentBatches.id, exceptRunId) : undefined,
      ),
    );
  return new Map(
    rows.flatMap(({ billId, amount, billOpenAmountAtPrep, ...run }) =>
      isOpenPaymentRun(run.status) ||
      unpaidRunCents(
        { amount, billOpenAmountAtPrep },
        openCents.get(billId) ?? 0,
      ) > 0
        ? [[billId, { ...run, amountCents: amountToCents(amount) }] as const]
        : [],
    ),
  );
}

/** The same answer for the bills on a screen, of any of these companies. */
export async function loadPayingRuns(
  companyIds: readonly string[],
  billIds: readonly string[],
): Promise<Map<string, PayingRun>> {
  if (billIds.length === 0 || companyIds.length === 0) {
    return new Map();
  }
  // Most bills were never in a run: their open amounts are not needed.
  const inRuns = await db
    .selectDistinct({
      companyId: paymentBatchItems.companyId,
      billId: paymentBatchItems.billId,
    })
    .from(paymentBatchItems)
    .where(
      and(
        inArray(paymentBatchItems.companyId, [...companyIds]),
        inArray(paymentBatchItems.billId, [...billIds]),
      ),
    );
  const byCompany = Map.groupBy(inRuns, ({ companyId }) => companyId);
  const found = await Promise.all(
    [...byCompany].map(([companyId, bills]) =>
      db.transaction(async (tx) => {
        const open = await loadBillOpenSnapshots(
          tx,
          companyId,
          bills.map(({ billId }) => billId),
        );
        return await findPayingRuns(
          tx,
          companyId,
          new Map([...open].map(([id, { openCents }]) => [id, openCents])),
        );
      }),
    ),
  );
  return new Map(found.flatMap((runs) => [...runs]));
}

/**
 * The refusal to settle a bill another way while a run pays it, undefined when
 * nothing is in the way. Every path that settles a bill asks here. Money a
 * bank statement already shows is the exception: it has left, so it is booked
 * and the run drops the bill.
 */
export async function refuseBillInRun(
  tx: LedgerTransaction,
  bill: { id: string; companyId: string; openCents: number },
  locale: CountryLanguage,
  {
    exceptRunId,
    onlyAtBank = false,
  }: {
    exceptRunId?: string;
    /** A credit only lowers an open run, but it cannot call back a bank file. */
    onlyAtBank?: boolean;
  } = {},
): Promise<ErrorResponseType | undefined> {
  const run = (
    await findPayingRuns(
      tx,
      bill.companyId,
      new Map([[bill.id, bill.openCents]]),
      exceptRunId,
    )
  ).get(bill.id);
  if (!run || (onlyAtBank && isOpenPaymentRun(run.status))) {
    return undefined;
  }
  return fail({
    message: scopedTranslation.scopedT(locale).t(payingRunTextKey(run.status), {
      batchNumber: run.batchNumber,
    }),
    errorType: ErrorResponseTypes.CONFLICT,
  });
}

const sameName = (left: string, right: string): boolean =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

type AccountPayment = Pick<
  PaymentToCheck,
  "iban" | "supplierName" | "vendorId"
>;

interface SharedAccount {
  /** Other suppliers with the same account, the paid ones first. */
  names: string[];
  /** Set once somebody confirmed that all of them share it. */
  confirmed: { userId: string | null; on: string | null } | null;
}

/** Who else uses the accounts of these payments. */
async function loadSharedAccounts(
  tx: LedgerTransaction,
  companyId: string,
  payments: readonly AccountPayment[],
): Promise<(payment: AccountPayment) => SharedAccount | null> {
  const ibans = [...new Set(payments.flatMap(({ iban }) => iban ?? []))];
  if (ibans.length === 0) {
    return () => null;
  }
  const [settings] = await tx
    .select({ shared: companyPaymentSettings.sharedSupplierAccounts })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);
  const contactIban = sql<string>`upper(regexp_replace(${contactPartners.iban}, '\\s', '', 'g'))`;
  const contacts = await tx
    .select({
      vendorId: contactPartners.id,
      supplierName: contactPartners.name,
      iban: contactIban,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isActive, true),
        inArray(contactIban, ibans),
      ),
    );
  const othersOf = (
    owners: readonly AccountPayment[],
    payment: AccountPayment,
  ): string[] => [
    ...new Set(
      owners
        .filter(
          (owner) =>
            payment.iban !== null &&
            owner.iban === payment.iban &&
            (owner.vendorId === null || owner.vendorId !== payment.vendorId) &&
            !sameName(owner.supplierName, payment.supplierName),
        )
        .map(({ supplierName }) => supplierName.trim()),
    ),
  ];
  return (payment) => {
    const names = othersOf([...contacts, ...payments], payment).toSorted();
    if (names.length === 0) {
      return null;
    }
    const entry = settings?.shared?.find(({ iban }) => iban === payment.iban);
    const isConfirmed = [payment.supplierName, ...names].every((name) =>
      entry?.suppliers.some((supplier) => sameName(supplier, name)),
    );
    const paidToo = othersOf(payments, payment).toSorted();
    return {
      names: isConfirmed && paidToo.length > 0 ? paidToo : names,
      confirmed:
        entry && isConfirmed
          ? {
              userId: entry.confirmedByUserId ?? null,
              on: entry.confirmedAt ?? null,
            }
          : null,
    };
  };
}

export interface PaymentToWarn
  extends
    AccountPayment,
    Omit<PaymentWarningFacts, "confirmedShared" | "duplicate"> {
  billId: string;
}

/**
 * What somebody should know about these payments before the money goes, by
 * bill. Nothing here keeps a payment back; that is `checkPayments`.
 */
export async function findPaymentWarnings(
  tx: LedgerTransaction,
  companyId: string,
  payments: readonly PaymentToWarn[],
  day: PaymentDay,
): Promise<Map<string, PaymentProblem[]>> {
  if (payments.length === 0) {
    return new Map();
  }
  const sharedAccount = await loadSharedAccounts(tx, companyId, payments);
  const shared = new Map(
    payments.flatMap((payment) => {
      const found = sharedAccount(payment);
      return found?.confirmed
        ? [[payment.billId, { ...found, confirmed: found.confirmed }] as const]
        : [];
    }),
  );
  const userIds = [...shared.values()].flatMap(
    ({ confirmed }) => confirmed.userId ?? [],
  );
  const people = new Map(
    userIds.length > 0
      ? (
          await tx
            .select({
              id: users.id,
              name: users.publicName,
              email: users.email,
            })
            .from(users)
            .where(inArray(users.id, userIds))
        ).map(({ id, name, email }) => [id, name.trim() || email] as const)
      : [],
  );
  const { pairs } = await readBillDuplicates(tx, {
    companyId,
    billIds: payments.map(({ billId }) => billId),
    limit: payments.length * 5,
  });
  const repeats = new Map(
    pairs
      .filter(
        ({ second }) => !second.reversed && second.status !== BillStatus.VOIDED,
      )
      .map(({ first, second }) => [first.id, second] as const),
  );
  return new Map(
    payments.flatMap((payment) => {
      const account = shared.get(payment.billId);
      const other = repeats.get(payment.billId);
      const found = paymentWarnings(
        {
          ...payment,
          confirmedShared: account
            ? {
                names: account.names,
                confirmedBy: people.get(account.confirmed.userId ?? ""),
                confirmedOn: account.confirmed.on ?? undefined,
              }
            : null,
          duplicate: other
            ? {
                otherBillId: other.id,
                otherBill: other.reference ?? other.date,
              }
            : null,
        },
        day,
      );
      return found.length > 0 ? [[payment.billId, found] as const] : [];
    }),
  );
}

/** Every problem of these payments by bill; a bill without one is absent. */
export async function checkPayments(
  tx: LedgerTransaction,
  companyId: string,
  payments: readonly PaymentToCheck[],
  /** The account the run pays from, if it is not the company's usual one. */
  debtorIban?: string,
): Promise<Map<string, PaymentProblem[]>> {
  const [settings] = await tx
    .select({ ownIban: companyPaymentSettings.bankIban })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);
  const ownIbans = [settings?.ownIban, debtorIban].flatMap((iban) =>
    iban ? normalizeIban(iban) : [],
  );
  const sharedAccount = await loadSharedAccounts(tx, companyId, payments);
  const unreviewed = await findUnreviewedPaymentIbans(
    tx,
    companyId,
    payments.flatMap(({ billId, iban }) =>
      iban ? [{ billId, creditorIban: iban }] : [],
    ),
  );

  const result = new Map<string, PaymentProblem[]>();
  for (const payment of payments) {
    const shared = sharedAccount(payment);
    const problems = paymentProblems({
      ...payment,
      lostDiscount: payment.lostDiscount ?? null,
      isValidIban: payment.iban !== null && isValidIban(payment.iban),
      isOwnAccount: payment.iban !== null && ownIbans.includes(payment.iban),
      sharedWith: shared && !shared.confirmed ? shared.names : [],
      isUnreviewed: unreviewed.has(payment.billId),
    });
    if (problems.length > 0) {
      result.set(payment.billId, problems);
    }
  }
  return result;
}

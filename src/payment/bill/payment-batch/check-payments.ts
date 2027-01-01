import "server-only";

import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { findUnreviewedPaymentIbans } from "@/finance/audit-controls/payment-iban";
import { companyPaymentSettings } from "@/payment/db";

import type { EarlyDiscount } from "../../payment-terms/early-discount";
import {
  paymentBatches,
  paymentBatchItems,
  type PaymentBatchStatusValue,
} from "./db";
import { isOpenPaymentRun, payingRunTextKey } from "./enum";
import { scopedTranslation } from "./i18n";
import { loadBillOpenSnapshots, unpaidRunCents } from "./model";
import {
  type PaymentFacts,
  type PaymentProblem,
  paymentProblems,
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

/** Suppliers of these payments that somebody confirmed to share an account. */
export async function findConfirmedShared(
  tx: LedgerTransaction,
  companyId: string,
  payments: readonly { supplierName: string; creditorIban: string }[],
): Promise<
  { suppliers: string[]; userId: string | null; confirmedAt: string | null }[]
> {
  const [settings] = await tx
    .select({ shared: companyPaymentSettings.sharedSupplierAccounts })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);
  return (settings?.shared ?? []).flatMap(
    ({ iban, suppliers, confirmedByUserId, confirmedAt }) =>
      payments.some(
        (payment) =>
          payment.creditorIban === iban &&
          suppliers.some((name) => sameName(name, payment.supplierName)),
      )
        ? [
            {
              suppliers,
              userId: confirmedByUserId ?? null,
              confirmedAt: confirmedAt ?? null,
            },
          ]
        : [],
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
  const ibans = [...new Set(payments.flatMap(({ iban }) => iban ?? []))];
  const [settings] = await tx
    .select({
      ownIban: companyPaymentSettings.bankIban,
      shared: companyPaymentSettings.sharedSupplierAccounts,
    })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);
  const ownIbans = [settings?.ownIban, debtorIban].flatMap((iban) =>
    iban ? normalizeIban(iban) : [],
  );
  const confirmed = new Map(
    (settings?.shared ?? []).map(({ iban, suppliers }) => [iban, suppliers]),
  );

  const contactIban = sql<string>`upper(regexp_replace(${contactPartners.iban}, '\\s', '', 'g'))`;
  const contacts =
    ibans.length > 0
      ? await tx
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
          )
      : [];
  const owners = [...contacts, ...payments];
  const sharedWith = (payment: PaymentToCheck): string[] => {
    const names = new Set(
      owners
        .filter(
          (owner) =>
            payment.iban !== null &&
            owner.iban === payment.iban &&
            (owner.vendorId === null || owner.vendorId !== payment.vendorId) &&
            !sameName(owner.supplierName, payment.supplierName),
        )
        .map(({ supplierName }) => supplierName.trim()),
    );
    const known = confirmed.get(payment.iban ?? "") ?? [];
    const isConfirmed = [payment.supplierName, ...names].every((name) =>
      known.some((supplier) => sameName(supplier, name)),
    );
    return isConfirmed ? [] : [...names].toSorted();
  };

  const unreviewed = await findUnreviewedPaymentIbans(
    tx,
    companyId,
    payments.flatMap(({ billId, iban }) =>
      iban ? [{ billId, creditorIban: iban }] : [],
    ),
  );

  const result = new Map<string, PaymentProblem[]>();
  for (const payment of payments) {
    const problems = paymentProblems({
      ...payment,
      lostDiscount: payment.lostDiscount ?? null,
      isValidIban: payment.iban !== null && isValidIban(payment.iban),
      isOwnAccount: payment.iban !== null && ownIbans.includes(payment.iban),
      sharedWith: sharedWith(payment),
      isUnreviewed: unreviewed.has(payment.billId),
    });
    if (problems.length > 0) {
      result.set(payment.billId, problems);
    }
  }
  return result;
}

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { findUnreviewedPaymentIbans } from "@/finance/audit-controls/payment-iban";
import { companyPaymentSettings } from "@/payment/db";

import {
  type PaymentFacts,
  type PaymentProblem,
  paymentProblems,
} from "./problems";
import { isValidIban, normalizeIban } from "./sepa-pain001";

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
  billId: string;
  billNumber: string;
  supplierName: string;
  vendorId: string | null;
}

const sameName = (left: string, right: string): boolean =>
  left.trim().toLowerCase() === right.trim().toLowerCase();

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

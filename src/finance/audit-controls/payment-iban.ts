import "server-only";

import { and, eq, inArray, isNotNull } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import type { PaymentBatchItem } from "@/payment/bill/payment-batch/db";

import { auditControlFindings } from "./db";
import {
  compareBills,
  detectSupplierIbanChanges,
  normalizeIban,
  type SupplierBillFact,
  supplierKey,
} from "./detectors";
import { loadBillFacts } from "./facts";

/**
 * The bills whose payout account changed without a review. It checks the
 * actual account, including an override entered at batch
 * preparation. A subsequent bill using the same account still needs the
 * review of the most recent change to that account.
 */
export async function findUnreviewedPaymentIbans(
  tx: LedgerTransaction,
  companyId: string,
  items: readonly Pick<PaymentBatchItem, "billId" | "creditorIban">[],
): Promise<Set<string>> {
  if (items.length === 0) {
    return new Set();
  }
  const bills = await loadBillFacts(companyId, undefined, tx);
  const billById = new Map(bills.map((bill) => [bill.id, bill]));
  const supplierBills = new Map<string, SupplierBillFact[]>();
  for (const bill of bills) {
    const key = supplierKey(bill);
    const group = supplierBills.get(key) ?? [];
    group.push(bill);
    supplierBills.set(key, group);
  }
  const pending = items.flatMap((item) => {
    const current = billById.get(item.billId);
    const iban = normalizeIban(item.creditorIban);
    if (!current || iban === null) {
      return [];
    }
    const history = (supplierBills.get(supplierKey(current)) ?? [])
      .filter((bill) => compareBills(bill, current) <= 0)
      .toSorted(compareBills);
    const changes = detectSupplierIbanChanges({
      companyId,
      periodFrom: history[0]?.issueDate ?? current.issueDate,
      periodTo: current.issueDate,
      bills: history.map((bill) =>
        bill.id === current.id ? { ...bill, iban } : bill,
      ),
    });
    const risk = changes.findLast((change) => change.evidence.newIban === iban);
    return risk ? [{ item, risk }] : [];
  });
  if (pending.length === 0) {
    return new Set();
  }

  const reviewed = await tx
    .select({
      fingerprint: auditControlFindings.fingerprint,
      evidence: auditControlFindings.evidence,
    })
    .from(auditControlFindings)
    .where(
      and(
        eq(auditControlFindings.companyId, companyId),
        eq(auditControlFindings.ruleCode, "SUPPLIER_IBAN_CHANGE"),
        eq(auditControlFindings.status, "RESOLVED_VALID"),
        isNotNull(auditControlFindings.resolvedAt),
        isNotNull(auditControlFindings.resolutionNote),
        inArray(
          auditControlFindings.fingerprint,
          pending.map(({ risk }) => risk.fingerprint),
        ),
      ),
    );
  const decisions = new Map(
    reviewed.map((finding) => [finding.fingerprint, finding.evidence]),
  );
  return new Set(
    pending
      .filter(({ risk }) => {
        const evidence = decisions.get(risk.fingerprint);
        return (
          evidence?.previousIban !== risk.evidence.previousIban ||
          evidence?.newIban !== risk.evidence.newIban
        );
      })
      .map(({ item }) => item.billId),
  );
}

import type { PGlite } from "@electric-sql/pglite";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { auditControlFindings } from "@/finance/audit-controls/db";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import { companyPaymentSettings } from "@/payment/db";

import type { PaymentBatchStatusValue } from "../db";

/** What a run reads when it follows a bill that was settled another way. */
export const FOLLOWED_RUN_TEST_DDL = [
  supplierEvidenceRecords,
  auditControlFindings,
  companyPaymentSettings,
]
  .map((table) => looseTable(table))
  .join("\n");

/** What the run says now: its stage, its sum and the amount of its line. */
export async function readPayingRun(
  pg: PGlite,
  batchId: string,
): Promise<{ status: string; sum: number; line: number | null } | undefined> {
  const { rows } = await pg.query<{
    status: string;
    sum: string;
    line: string | null;
  }>(
    `SELECT r.status, r.control_sum AS sum, i.amount AS line
     FROM payment_batches r LEFT JOIN payment_batch_items i ON i.batch_id = r.id
     WHERE r.id = $1`,
    [batchId],
  );
  const [row] = rows;
  return (
    row && {
      status: row.status,
      sum: Number(row.sum),
      line: row.line === null ? null : Number(row.line),
    }
  );
}

/** Puts one bill into a payment run, for tests of the other ways to pay it. */
export async function insertPayingRun(
  pg: PGlite,
  bill: { companyId: string; billId: string; amount: number },
  status: PaymentBatchStatusValue,
  batchNumber = `PAY-${crypto.randomUUID().slice(0, 6)}`,
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_batches
      (id, company_id, batch_number, status, currency, debtor_name, debtor_iban, requested_execution_date, item_count, control_sum, prepared_by_user_id)
     VALUES ($1, $2, $3, $4, 'EUR', 'Payer', 'DE89370400440532013000', '2026-12-18', 1, $5, $6)`,
    [id, bill.companyId, batchNumber, status, bill.amount, crypto.randomUUID()],
  );
  await pg.query(
    `INSERT INTO payment_batch_items
      (id, batch_id, company_id, bill_id, supplier_name, bill_number, creditor_iban, remittance_info, end_to_end_id, amount, currency, bill_open_amount_at_prep)
     VALUES ($1, $2, $3, $4, 'Supplier', 'BILL', 'SK3112000000198742637541', 'BILL', 'E2E', $5, 'EUR', $5)`,
    [crypto.randomUUID(), id, bill.companyId, bill.billId, bill.amount],
  );
  return id;
}

/** A run that changes its mind, such as one the bank never got. */
export async function setRunStatus(
  pg: PGlite,
  batchId: string,
  status: PaymentBatchStatusValue,
): Promise<void> {
  await pg.query("UPDATE payment_batches SET status = $2 WHERE id = $1", [
    batchId,
    status,
  ]);
}

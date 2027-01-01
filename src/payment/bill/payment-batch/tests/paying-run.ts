import type { PGlite } from "@electric-sql/pglite";

import type { PaymentBatchStatusValue } from "../db";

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

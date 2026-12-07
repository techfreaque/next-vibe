/**
 * Minimal bank tables for isolated PGlite tests that read document open
 * balances. Open balances count bank-split allocations
 * (`getInvoicePaymentsSubquery` / `getBillPaymentsSubquery` in
 * src/finance/document-balance.ts), so any test schema with invoices or bills
 * needs these columns. Idempotent: completes partial test tables.
 */
export const BANK_SPLIT_LEDGER_TEST_DDL = `
  CREATE TABLE IF NOT EXISTS bank_statement_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE bank_statement_lines ADD COLUMN IF NOT EXISTS currency text;
  CREATE TABLE IF NOT EXISTS bank_statement_line_splits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE bank_statement_line_splits
    ADD COLUMN IF NOT EXISTS bank_statement_line_id uuid,
    ADD COLUMN IF NOT EXISTS company_id uuid,
    ADD COLUMN IF NOT EXISTS target_type text,
    ADD COLUMN IF NOT EXISTS invoice_id uuid,
    ADD COLUMN IF NOT EXISTS bill_id uuid,
    ADD COLUMN IF NOT EXISTS amount numeric(14, 4),
    ADD COLUMN IF NOT EXISTS created_journal_entry_id uuid;
`;

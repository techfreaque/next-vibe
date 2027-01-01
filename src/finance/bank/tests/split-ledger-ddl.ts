import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import {
  paymentBatches,
  paymentBatchItems,
} from "@/payment/bill/payment-batch/db";

/**
 * Minimal bank tables for isolated PGlite tests that read document open
 * balances. Open balances count bank-split allocations
 * (`getInvoicePaymentsSubquery` / `getBillPaymentsSubquery` in
 * src/finance/document-balance.ts), so any test schema with invoices or bills
 * needs these columns. Bill open balances also subtract live supplier credit
 * note allocations, so the vendor credit tables are included. Bill approval
 * looks for an already booked bank payment of the supplier (evidence mode),
 * so the bank line, split account and vendor bank names are included too.
 * Invoice reads select every `payment_invoices` column, so a test-created
 * invoice table gets the newer columns added here (only if the test made one).
 * Paying a bill asks whether a payment run already does, so the run tables are
 * included. Idempotent:
 * completes partial test tables.
 */
export const BANK_SPLIT_LEDGER_TEST_DDL = `
  ALTER TABLE IF EXISTS payment_invoices
    ADD COLUMN IF NOT EXISTS invoice_date date NOT NULL DEFAULT CURRENT_DATE,
    ADD COLUMN IF NOT EXISTS partner_id uuid,
    ADD COLUMN IF NOT EXISTS payment_terms_id uuid;
  CREATE TABLE IF NOT EXISTS bank_statement_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE bank_statement_lines
    ADD COLUMN IF NOT EXISTS currency text,
    ADD COLUMN IF NOT EXISTS company_id uuid,
    ADD COLUMN IF NOT EXISTS booked_date date,
    ADD COLUMN IF NOT EXISTS amount numeric(14, 4),
    ADD COLUMN IF NOT EXISTS native_amount numeric(14, 4),
    ADD COLUMN IF NOT EXISTS native_currency text,
    ADD COLUMN IF NOT EXISTS counterparty text,
    ADD COLUMN IF NOT EXISTS description text,
    ADD COLUMN IF NOT EXISTS supplier_bill_id uuid;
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
    ADD COLUMN IF NOT EXISTS account_id uuid,
    ADD COLUMN IF NOT EXISTS created_journal_entry_id uuid;
  CREATE TABLE IF NOT EXISTS contact_partners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE contact_partners
    ADD COLUMN IF NOT EXISTS company_id uuid,
    ADD COLUMN IF NOT EXISTS name text,
    ADD COLUMN IF NOT EXISTS is_vendor boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS iban text,
    ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS bank_counterparty_names jsonb NOT NULL DEFAULT '[]'::jsonb;
  CREATE TABLE IF NOT EXISTS vendor_credit_notes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE vendor_credit_notes
    ADD COLUMN IF NOT EXISTS company_id uuid,
    ADD COLUMN IF NOT EXISTS vendor_id uuid,
    ADD COLUMN IF NOT EXISTS supplier_name text,
    ADD COLUMN IF NOT EXISTS supplier_vat_number text,
    ADD COLUMN IF NOT EXISTS credit_note_number text,
    ADD COLUMN IF NOT EXISTS original_bill_id uuid,
    ADD COLUMN IF NOT EXISTS issue_date timestamp,
    ADD COLUMN IF NOT EXISTS currency text DEFAULT 'EUR',
    ADD COLUMN IF NOT EXISTS status text DEFAULT 'enums.status.draft',
    ADD COLUMN IF NOT EXISTS subtotal numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS tax_amount numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS total numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS reason text,
    ADD COLUMN IF NOT EXISTS journal_entry_id uuid,
    ADD COLUMN IF NOT EXISTS metadata jsonb,
    ADD COLUMN IF NOT EXISTS created_by_user_id uuid,
    ADD COLUMN IF NOT EXISTS posted_at timestamp,
    ADD COLUMN IF NOT EXISTS voided_at timestamp,
    ADD COLUMN IF NOT EXISTS created_at timestamp DEFAULT now(),
    ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
  CREATE TABLE IF NOT EXISTS vendor_credit_note_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE vendor_credit_note_lines
    ADD COLUMN IF NOT EXISTS credit_note_id uuid,
    ADD COLUMN IF NOT EXISTS original_bill_line_id uuid,
    ADD COLUMN IF NOT EXISTS description text,
    ADD COLUMN IF NOT EXISTS product_id uuid,
    ADD COLUMN IF NOT EXISTS account_id uuid,
    ADD COLUMN IF NOT EXISTS quantity numeric(12, 4) DEFAULT 1,
    ADD COLUMN IF NOT EXISTS unit_price numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS tax_rate numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS tax_amount numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS line_total numeric(12, 4) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0,
    ADD COLUMN IF NOT EXISTS created_at timestamp DEFAULT now(),
    ADD COLUMN IF NOT EXISTS updated_at timestamp DEFAULT now();
  CREATE TABLE IF NOT EXISTS vendor_credit_allocations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  ALTER TABLE vendor_credit_allocations
    ADD COLUMN IF NOT EXISTS company_id uuid,
    ADD COLUMN IF NOT EXISTS credit_note_id uuid,
    ADD COLUMN IF NOT EXISTS kind text,
    ADD COLUMN IF NOT EXISTS bill_id uuid,
    ADD COLUMN IF NOT EXISTS amount numeric(12, 4),
    ADD COLUMN IF NOT EXISTS journal_entry_id uuid,
    ADD COLUMN IF NOT EXISTS allocated_at timestamp DEFAULT now(),
    ADD COLUMN IF NOT EXISTS created_by_user_id uuid,
    ADD COLUMN IF NOT EXISTS reversed_at timestamp,
    ADD COLUMN IF NOT EXISTS reversed_by_user_id uuid;
  ${[paymentBatches, paymentBatchItems]
    .map((table) =>
      looseTable(table).replace("CREATE TABLE", "CREATE TABLE IF NOT EXISTS"),
    )
    .join("\n")}
`;

/** Records a reversed journal entry may have booked: loans and provisions. */
export const REVERSAL_SOURCE_TEST_DDL = `
  CREATE TABLE IF NOT EXISTS treasury_debt_facilities (
    id uuid PRIMARY KEY, status text, updated_at timestamp
  );
  CREATE TABLE IF NOT EXISTS treasury_debt_instalments (
    id uuid PRIMARY KEY, facility_id uuid, company_id uuid, status text,
    journal_entry_id uuid, posted_by_user_id uuid, posted_at timestamp
  );
  CREATE TABLE IF NOT EXISTS journal_accrual_installments (
    id uuid PRIMARY KEY, company_id uuid, status text,
    journal_entry_id uuid, posted_by_user_id uuid, posted_at timestamp
  );
  CREATE TABLE IF NOT EXISTS accounting_provision_events (
    id uuid PRIMARY KEY, provision_id uuid, company_id uuid, event_type text,
    event_date date, amount_cents bigint, counter_account_id uuid,
    journal_entry_id uuid, notes text, idempotency_key text,
    created_by_user_id uuid, created_at timestamp
  );
`;

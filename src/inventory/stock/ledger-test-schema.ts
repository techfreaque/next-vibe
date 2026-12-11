/**
 * Ledger tables for isolated PGlite repository tests that book stock value.
 * Mirrors the columns of src/chart-of-accounts/db.ts (drizzle inserts name
 * every column). Each test owns its company and product tables.
 */
export const LEDGER_TEST_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS account_nodes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL,
    template_node_id uuid,
    code text NOT NULL,
    name text NOT NULL DEFAULT 'Account',
    type text NOT NULL,
    subtype text NOT NULL,
    parent_id uuid,
    is_postable boolean NOT NULL DEFAULT true,
    is_active boolean NOT NULL DEFAULT true,
    is_system boolean NOT NULL DEFAULT false,
    description text,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS accounting_periods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL,
    name text NOT NULL DEFAULT 'Period',
    start_date timestamp NOT NULL,
    end_date timestamp NOT NULL,
    status text NOT NULL DEFAULT 'enums.periodStatus.OPEN',
    closed_at timestamp,
    closed_by_user_id uuid,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS journal_entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL,
    period_id uuid,
    entry_number text NOT NULL,
    date timestamp NOT NULL,
    description text NOT NULL,
    memo text,
    status text NOT NULL,
    reversal_of_id uuid,
    reversed_by_id uuid,
    posted_at timestamp,
    posted_by_user_id uuid,
    source_type text,
    source_id uuid,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS journal_entry_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id uuid NOT NULL REFERENCES journal_entries(id),
    account_id uuid NOT NULL REFERENCES account_nodes(id),
    type text NOT NULL,
    amount numeric(14,4) NOT NULL,
    currency text NOT NULL,
    functional_amount numeric(14,4),
    functional_currency text,
    exchange_rate numeric(16,8),
    description text,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamp DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS exchange_rates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid,
    base_currency text NOT NULL,
    quote_currency text NOT NULL,
    rate numeric(16,8) NOT NULL,
    rate_date date NOT NULL,
    source text NOT NULL DEFAULT 'ECB',
    created_by_user_id uuid,
    created_at timestamp DEFAULT now() NOT NULL
  );
`;

/** Per-account functional debit minus credit for one company. */
export const LEDGER_BALANCES_SQL = `
  SELECT a.code, a.subtype,
    round(sum(CASE WHEN l.type = 'enums.lineType.DEBIT' THEN coalesce(l.functional_amount, l.amount)
              ELSE -coalesce(l.functional_amount, l.amount) END), 4)::float8 AS balance
  FROM journal_entry_lines l
  JOIN journal_entries e ON e.id = l.journal_entry_id
  JOIN account_nodes a ON a.id = l.account_id
  WHERE e.company_id = $1
  GROUP BY a.code, a.subtype
  ORDER BY a.code
`;

/** Entries whose functional debits and credits differ (must be empty). */
export const UNBALANCED_ENTRIES_SQL = `
  SELECT e.id
  FROM journal_entries e
  JOIN journal_entry_lines l ON l.journal_entry_id = e.id
  WHERE e.company_id = $1
  GROUP BY e.id
  HAVING round(sum(CASE WHEN l.type = 'enums.lineType.DEBIT' THEN coalesce(l.functional_amount, l.amount)
                   ELSE -coalesce(l.functional_amount, l.amount) END), 4) <> 0
`;

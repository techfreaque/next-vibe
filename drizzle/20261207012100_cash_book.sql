CREATE TABLE "cash_book_desks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"code" text NOT NULL,
	"currency" text NOT NULL,
	"account_code" text NOT NULL,
	"account_id" uuid NOT NULL,
	"opened_on" date NOT NULL,
	"opening_amount" numeric(14, 4) NOT NULL,
	"evidence" text NOT NULL,
	"accountant" text NOT NULL,
	"accepted_on" date NOT NULL,
	"acceptance_reference" text NOT NULL,
	"opened_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"request_digest" text NOT NULL,
	CONSTRAINT "uq_cash_book_desk_series" UNIQUE("company_id","code","currency"),
	CONSTRAINT "uq_cash_book_desk_account" UNIQUE("account_id"),
	CONSTRAINT "uq_cash_book_desk_company_id" UNIQUE("company_id","id"),
	CONSTRAINT "ck_cash_book_opening_amount" CHECK ("cash_book_desks"."opening_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "cash_book_vouchers" (
	"id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"desk_id" uuid NOT NULL,
	"direction" text NOT NULL,
	"sequence" integer NOT NULL,
	"position" integer NOT NULL,
	"booked_on" date NOT NULL,
	"amount" numeric(14, 4) NOT NULL,
	"balance_after" numeric(18, 4) NOT NULL,
	"company_name" text NOT NULL,
	"counter_account_code" text NOT NULL,
	"counter_account_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"counterparty" text NOT NULL,
	"evidence" text NOT NULL,
	"relationship" text NOT NULL,
	"fiscal_receipt" text,
	"relationship_total_eur" numeric(14, 4) NOT NULL,
	"statutory_amount_eur" numeric(14, 4) NOT NULL,
	"statutory_rule" text NOT NULL,
	"statutory_rate_date" date,
	"statutory_quote_per_euro" numeric(16, 8),
	"invoice_id" uuid,
	"bill_id" uuid,
	"journal_number" text NOT NULL,
	"document_number" text,
	"journal_entry_id" uuid NOT NULL,
	"posted_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"request_digest" text NOT NULL,
	CONSTRAINT "uq_cash_book_voucher_sequence" UNIQUE("desk_id","direction","sequence"),
	CONSTRAINT "uq_cash_book_voucher_evidence" UNIQUE("company_id","evidence"),
	CONSTRAINT "uq_cash_book_voucher_journal" UNIQUE("journal_entry_id"),
	CONSTRAINT "uq_cash_book_voucher_bill" UNIQUE("bill_id"),
	CONSTRAINT "uq_cash_book_voucher_fiscal" UNIQUE("company_id","fiscal_receipt"),
	CONSTRAINT "uq_cash_book_voucher_position" UNIQUE("desk_id","position"),
	CONSTRAINT "ck_cash_book_voucher_direction" CHECK ("cash_book_vouchers"."direction" in ('actions.in', 'actions.out')),
	CONSTRAINT "ck_cash_book_voucher_positive" CHECK ("cash_book_vouchers"."sequence" > 0 and "cash_book_vouchers"."position" > 0 and "cash_book_vouchers"."amount" > 0 and "cash_book_vouchers"."balance_after" >= 0),
	CONSTRAINT "ck_cash_book_voucher_document" CHECK ("cash_book_vouchers"."invoice_id" is null or "cash_book_vouchers"."bill_id" is null),
	CONSTRAINT "ck_cash_book_voucher_statutory" CHECK ("cash_book_vouchers"."statutory_amount_eur" > 0 and "cash_book_vouchers"."relationship_total_eur" >= "cash_book_vouchers"."statutory_amount_eur" and (("cash_book_vouchers"."statutory_quote_per_euro" is null and "cash_book_vouchers"."statutory_rate_date" is null) or ("cash_book_vouchers"."statutory_quote_per_euro" is not null and "cash_book_vouchers"."statutory_quote_per_euro" > 0 and "cash_book_vouchers"."statutory_rate_date" is not null)))
);
--> statement-breakpoint
ALTER TABLE "cash_book_desks" ADD CONSTRAINT "cash_book_desks_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_desks" ADD CONSTRAINT "cash_book_desks_account_id_account_nodes_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "cash_book_vouchers_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "cash_book_vouchers_counter_account_id_account_nodes_id_fk" FOREIGN KEY ("counter_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "cash_book_vouchers_invoice_id_payment_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."payment_invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "cash_book_vouchers_bill_id_payment_bills_id_fk" FOREIGN KEY ("bill_id") REFERENCES "public"."payment_bills"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "cash_book_vouchers_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ADD CONSTRAINT "fk_cash_book_voucher_desk_company" FOREIGN KEY ("company_id","desk_id") REFERENCES "public"."cash_book_desks"("company_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_cash_book_voucher_relationship" ON "cash_book_vouchers" USING btree ("company_id","relationship");
--> statement-breakpoint
CREATE FUNCTION cash_book_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Cash book history is immutable' USING ERRCODE = '23514';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER cash_book_desks_immutable BEFORE UPDATE OR DELETE ON cash_book_desks
FOR EACH ROW EXECUTE FUNCTION cash_book_immutable();
--> statement-breakpoint
CREATE TRIGGER cash_book_vouchers_immutable BEFORE UPDATE OR DELETE ON cash_book_vouchers
FOR EACH ROW EXECUTE FUNCTION cash_book_immutable();
--> statement-breakpoint
CREATE TRIGGER cash_book_desks_no_truncate BEFORE TRUNCATE ON cash_book_desks
FOR EACH STATEMENT EXECUTE FUNCTION cash_book_immutable();
--> statement-breakpoint
CREATE TRIGGER cash_book_vouchers_no_truncate BEFORE TRUNCATE ON cash_book_vouchers
FOR EACH STATEMENT EXECUTE FUNCTION cash_book_immutable();
--> statement-breakpoint
CREATE FUNCTION cash_book_protect_posted_journal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  entry_id uuid;
BEGIN
  IF TG_TABLE_NAME = 'journal_entries' THEN
    IF TG_OP = 'UPDATE' THEN
      IF OLD.posted_by_user_id IS NOT NULL AND NEW.posted_by_user_id IS NULL
        AND (to_jsonb(OLD) - 'posted_by_user_id') = (to_jsonb(NEW) - 'posted_by_user_id') THEN
        RETURN NEW;
      END IF;
    END IF;
    entry_id := OLD.id;
  ELSE
    entry_id := OLD.journal_entry_id;
  END IF;

  -- Protect existing ledger balances used at cutover as well as journals issued
  -- by the cash book. Drafts may still be corrected or deleted.
  IF EXISTS (
    SELECT 1 FROM journal_entries j
    JOIN journal_entry_lines l ON l.journal_entry_id = j.id
    JOIN cash_book_desks d ON d.account_id = l.account_id
    WHERE j.id = entry_id AND j.status IN ('enums.journalEntryStatus.POSTED', 'enums.journalEntryStatus.REVERSED')
  ) THEN
    RAISE EXCEPTION 'Posted journal belongs to a cash book' USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER cash_book_protect_journal_header BEFORE UPDATE OR DELETE ON journal_entries
FOR EACH ROW EXECUTE FUNCTION cash_book_protect_posted_journal();
--> statement-breakpoint
CREATE TRIGGER cash_book_protect_journal_line BEFORE UPDATE OR DELETE ON journal_entry_lines
FOR EACH ROW EXECUTE FUNCTION cash_book_protect_posted_journal();
--> statement-breakpoint
CREATE FUNCTION cash_book_is_year_boundary(entry_id uuid) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE
  matched boolean;
BEGIN
  IF to_regclass('public.accounting_year_closings') IS NULL THEN
    RETURN false;
  END IF;

  -- Both journals must be in the same confirmed year-end record and exactly
  -- offset each registered cash account in its native currency.
  EXECUTE $query$
    WITH pair AS (
      SELECT e.id
      FROM journal_entries current_entry
      JOIN public.accounting_year_closings h
        ON h.id = current_entry.source_id AND h.company_id = current_entry.company_id
      CROSS JOIN LATERAL jsonb_array_elements(h.postings) p
      JOIN journal_entries e ON e.id = (p->>'entryId')::uuid
        AND e.company_id = h.company_id AND e.source_id = h.id
        AND e.status = 'enums.journalEntryStatus.POSTED'
        AND e.reversal_of_id IS NULL AND e.reversed_by_id IS NULL
      WHERE current_entry.id = $1 AND (
        (p->>'stage' = 'balance'
          AND e.date::date = h.year_end
          AND e.source_type = 'enums.journalSourceType.PERIOD_CLOSE')
        OR (p->>'stage' = 'opening'
          AND e.date::date = h.year_end + 1
          AND e.source_type = 'enums.journalSourceType.MANUAL')
      )
    )
    SELECT (SELECT count(DISTINCT id) FROM pair) = 2
      AND EXISTS (SELECT 1 FROM pair WHERE id = $1)
      AND NOT EXISTS (
        SELECT 1
        FROM pair JOIN journal_entry_lines l ON l.journal_entry_id = pair.id
        JOIN cash_book_desks d ON d.account_id = l.account_id
        GROUP BY d.id
        HAVING count(DISTINCT pair.id) <> 2
          OR bool_or(l.currency <> d.currency)
          OR sum(CASE WHEN l.type = 'enums.lineType.DEBIT' THEN l.amount ELSE -l.amount END) <> 0
      )
  $query$ INTO matched USING entry_id;
  RETURN matched;
END;
$$;
--> statement-breakpoint
CREATE FUNCTION cash_book_check_posted_journal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  entry_id uuid;
  voucher cash_book_vouchers%ROWTYPE;
  desk cash_book_desks%ROWTYPE;
  journal journal_entries%ROWTYPE;
  cash_type text;
  counter_type text;
BEGIN
  IF TG_TABLE_NAME = 'journal_entries' THEN
    IF TG_OP = 'UPDATE' THEN
      IF OLD.posted_by_user_id IS NOT NULL AND NEW.posted_by_user_id IS NULL
        AND (to_jsonb(OLD) - 'posted_by_user_id') = (to_jsonb(NEW) - 'posted_by_user_id') THEN
        RETURN NULL;
      END IF;
    END IF;
    entry_id := NEW.id;
  ELSE
    entry_id := NEW.journal_entry_id;
  END IF;

  SELECT * INTO voucher FROM cash_book_vouchers WHERE journal_entry_id = entry_id;
  IF NOT FOUND THEN
    IF EXISTS (
      SELECT 1 FROM journal_entries j
      JOIN journal_entry_lines l ON l.journal_entry_id = j.id
      JOIN cash_book_desks d ON d.account_id = l.account_id
      WHERE j.id = entry_id AND j.status IN ('enums.journalEntryStatus.POSTED', 'enums.journalEntryStatus.REVERSED')
    ) AND NOT cash_book_is_year_boundary(entry_id) THEN
      RAISE EXCEPTION 'Use a voucher for a registered cash account' USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
  END IF;

  SELECT * INTO desk FROM cash_book_desks WHERE id = voucher.desk_id;
  SELECT * INTO journal FROM journal_entries WHERE id = entry_id;
  IF voucher.direction = 'actions.in' THEN
    cash_type := 'enums.lineType.DEBIT';
    counter_type := 'enums.lineType.CREDIT';
  ELSE
    cash_type := 'enums.lineType.CREDIT';
    counter_type := 'enums.lineType.DEBIT';
  END IF;

  IF journal.company_id IS DISTINCT FROM voucher.company_id
    OR journal.status IS DISTINCT FROM 'enums.journalEntryStatus.POSTED'
    OR journal.date::date IS DISTINCT FROM voucher.booked_on
    OR journal.entry_number IS DISTINCT FROM voucher.journal_number
    OR journal.reversal_of_id IS NOT NULL OR journal.reversed_by_id IS NOT NULL
    OR voucher.booked_on < desk.opened_on
    OR voucher.counter_account_id = desk.account_id
    OR EXISTS (SELECT 1 FROM cash_book_desks WHERE account_id = voucher.counter_account_id)
    OR journal.source_id IS DISTINCT FROM coalesce(voucher.invoice_id, voucher.bill_id, voucher.id)
    OR journal.source_type IS DISTINCT FROM (CASE
      WHEN voucher.invoice_id IS NOT NULL THEN 'enums.journalSourceType.AR_PAYMENT'
      WHEN voucher.bill_id IS NOT NULL THEN 'enums.journalSourceType.AP_PAYMENT'
      ELSE 'enums.journalSourceType.MANUAL'
    END)
    OR (SELECT count(*) FROM journal_entry_lines WHERE journal_entry_id = entry_id) <> 2
    OR NOT EXISTS (
      SELECT 1 FROM journal_entry_lines
      WHERE journal_entry_id = entry_id AND account_id = desk.account_id
        AND type = cash_type AND currency = desk.currency AND amount = voucher.amount
    )
    OR NOT EXISTS (
      SELECT 1 FROM journal_entry_lines l JOIN account_nodes a ON a.id = l.account_id
      WHERE l.journal_entry_id = entry_id AND a.company_id = voucher.company_id
        AND l.account_id = voucher.counter_account_id AND l.type = counter_type
        AND l.currency = desk.currency AND l.amount = voucher.amount
    )
  THEN
    RAISE EXCEPTION 'Cash voucher and journal do not reconcile' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER cash_book_check_journal_header AFTER INSERT OR UPDATE ON journal_entries
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION cash_book_check_posted_journal();
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER cash_book_check_journal_line AFTER INSERT OR UPDATE ON journal_entry_lines
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION cash_book_check_posted_journal();
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER cash_book_check_voucher AFTER INSERT ON cash_book_vouchers
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION cash_book_check_posted_journal();

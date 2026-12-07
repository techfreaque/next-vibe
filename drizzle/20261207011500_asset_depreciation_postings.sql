CREATE TABLE "asset_depreciation_approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"country" text NOT NULL,
	"currency" text NOT NULL,
	"first_month" date NOT NULL,
	"expense_account_id" uuid NOT NULL,
	"accumulated_account_id" uuid NOT NULL,
	"expense_code" text NOT NULL,
	"accumulated_code" text NOT NULL,
	"approval_reference" text NOT NULL,
	"approved_by" uuid NOT NULL,
	"approved_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "ck_asset_depr_approval_month" CHECK (extract(day from "asset_depreciation_approvals"."first_month") = 1),
	CONSTRAINT "ck_asset_depr_approval_scope" CHECK ("asset_depreciation_approvals"."country" ~ '^[A-Z]{2}$' AND "asset_depreciation_approvals"."country" <> 'XX'
        AND "asset_depreciation_approvals"."currency" ~ '^[A-Z]{3}$'
        AND "asset_depreciation_approvals"."expense_account_id" <> "asset_depreciation_approvals"."accumulated_account_id"),
	CONSTRAINT "ck_asset_depr_approval_evidence" CHECK (length(trim("asset_depreciation_approvals"."approval_reference")) BETWEEN 1 AND 200
        AND trim("asset_depreciation_approvals"."expense_code") <> '' AND trim("asset_depreciation_approvals"."accumulated_code") <> ''
        AND ("asset_depreciation_approvals"."revoked_at" IS NULL OR "asset_depreciation_approvals"."revoked_at" >= "asset_depreciation_approvals"."approved_at"))
);

--> statement-breakpoint
CREATE TABLE "asset_depreciation_postings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"book_month" date NOT NULL,
	"approval_id" uuid NOT NULL,
	"journal_entry_id" uuid NOT NULL,
	"amount" numeric(14, 4) NOT NULL,
	"currency" text NOT NULL,
	"preview_token" text NOT NULL,
	"posted_by" uuid NOT NULL,
	CONSTRAINT "uq_asset_depr_posting_month" UNIQUE("company_id","asset_id","book_month"),
	CONSTRAINT "uq_asset_depr_posting_journal" UNIQUE("journal_entry_id"),
	CONSTRAINT "ck_asset_depr_posting_values" CHECK (extract(day from "asset_depreciation_postings"."book_month") = 1 AND "asset_depreciation_postings"."amount" > 0
        AND "asset_depreciation_postings"."currency" ~ '^[A-Z]{3}$' AND "asset_depreciation_postings"."preview_token" ~ '^[a-f0-9]{64}$')
);

--> statement-breakpoint
ALTER TABLE "asset_depreciation_approvals" ADD CONSTRAINT "asset_depreciation_approvals_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_approvals" ADD CONSTRAINT "asset_depreciation_approvals_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_approvals" ADD CONSTRAINT "asset_depreciation_approvals_expense_account_id_account_nodes_id_fk" FOREIGN KEY ("expense_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_approvals" ADD CONSTRAINT "asset_depreciation_approvals_accumulated_account_id_account_nodes_id_fk" FOREIGN KEY ("accumulated_account_id") REFERENCES "public"."account_nodes"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_postings" ADD CONSTRAINT "asset_depreciation_postings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_postings" ADD CONSTRAINT "asset_depreciation_postings_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_postings" ADD CONSTRAINT "asset_depreciation_postings_approval_id_asset_depreciation_approvals_id_fk" FOREIGN KEY ("approval_id") REFERENCES "public"."asset_depreciation_approvals"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "asset_depreciation_postings" ADD CONSTRAINT "asset_depreciation_postings_journal_entry_id_journal_entries_id_fk" FOREIGN KEY ("journal_entry_id") REFERENCES "public"."journal_entries"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_asset_depr_active_approval_month" ON "asset_depreciation_approvals" USING btree ("company_id","asset_id","country","first_month") WHERE "asset_depreciation_approvals"."revoked_at" IS NULL;
--> statement-breakpoint
CREATE FUNCTION protect_asset_depreciation_approval() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Match the lock order used to review and post within the application.
    PERFORM 1 FROM companies
      WHERE id = NEW.company_id AND is_active
        AND country = NEW.country AND currency = NEW.currency
      FOR UPDATE;
    IF NOT FOUND
      OR NEW.approved_at > clock_timestamp()
      OR NEW.revoked_at IS NOT NULL
      OR NOT EXISTS (
        SELECT 1 FROM company_members
        WHERE company_id = NEW.company_id AND user_id = NEW.approved_by AND is_active
          AND role IN (
            'enums.companyMemberRole.accountant', 'enums.companyMemberRole.admin',
            'enums.companyMemberRole.owner'
          )
      )
      OR NOT EXISTS (
        SELECT 1 FROM fixed_assets
        WHERE id = NEW.asset_id AND company_id = NEW.company_id AND currency = NEW.currency
      )
      OR NOT EXISTS (
        SELECT 1 FROM account_nodes
        WHERE id = NEW.expense_account_id AND company_id = NEW.company_id
          AND code = NEW.expense_code AND is_active AND is_postable
      )
      OR NOT EXISTS (
        SELECT 1 FROM account_nodes
        WHERE id = NEW.accumulated_account_id AND company_id = NEW.company_id
          AND code = NEW.accumulated_code AND is_active AND is_postable
      )
    THEN
      RAISE EXCEPTION 'Invalid fixed asset depreciation approval' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL
      AND NEW.revoked_at <= clock_timestamp()
      AND (to_jsonb(OLD) - 'revoked_at') = (to_jsonb(NEW) - 'revoked_at')
    THEN
      PERFORM 1 FROM companies WHERE id = OLD.company_id FOR UPDATE;
      RETURN NEW;
    END IF;
  END IF;
  RAISE EXCEPTION 'Fixed asset depreciation approvals only support revocation' USING ERRCODE = '23514';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER asset_depr_approval_changes
  BEFORE INSERT OR UPDATE OR DELETE ON "asset_depreciation_approvals"
  FOR EACH ROW EXECUTE FUNCTION protect_asset_depreciation_approval();
--> statement-breakpoint
CREATE TRIGGER asset_depr_approval_no_truncate
  BEFORE TRUNCATE ON "asset_depreciation_approvals"
  FOR EACH STATEMENT EXECUTE FUNCTION protect_asset_depreciation_approval();
--> statement-breakpoint
CREATE FUNCTION protect_asset_depreciation_posting() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'Fixed asset depreciation postings are immutable' USING ERRCODE = '23514';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM fixed_assets asset
    JOIN asset_depreciation_approvals approval
      ON approval.id = NEW.approval_id AND approval.asset_id = asset.id
      AND approval.company_id = asset.company_id
    JOIN journal_entries entry
      ON entry.id = NEW.journal_entry_id AND entry.company_id = asset.company_id
    WHERE asset.id = NEW.asset_id AND asset.company_id = NEW.company_id
      AND asset.currency = NEW.currency AND approval.currency = NEW.currency
      AND approval.revoked_at IS NULL AND approval.first_month <= NEW.book_month
      AND entry.source_id = NEW.id AND entry.source_type = 'enums.journalSourceType.MANUAL'
      AND entry.status = 'enums.journalEntryStatus.POSTED' AND entry.reversal_of_id IS NULL
      AND entry.posted_by_user_id = NEW.posted_by
      AND entry.date::date = (NEW.book_month + interval '1 month' - interval '1 day')::date
  )
  THEN
    RAISE EXCEPTION 'Invalid fixed asset depreciation posting link' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER asset_depr_posting_changes
  BEFORE INSERT OR UPDATE OR DELETE ON "asset_depreciation_postings"
  FOR EACH ROW EXECUTE FUNCTION protect_asset_depreciation_posting();
--> statement-breakpoint
CREATE TRIGGER asset_depr_posting_no_truncate
  BEFORE TRUNCATE ON "asset_depreciation_postings"
  FOR EACH STATEMENT EXECUTE FUNCTION protect_asset_depreciation_posting();

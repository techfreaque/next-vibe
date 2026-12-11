ALTER TABLE "contact_partners" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_invoices" ADD COLUMN "invoice_date" date DEFAULT CURRENT_DATE NOT NULL;--> statement-breakpoint
UPDATE "payment_invoices" AS "i" SET "invoice_date" = CASE
	WHEN "i"."metadata"->'legal'->>'issueDate' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN ("i"."metadata"->'legal'->>'issueDate')::date
	ELSE coalesce(
		(SELECT "je"."date"::date FROM "journal_entries" AS "je" WHERE "je"."id" = "i"."journal_entry_id"),
		"i"."created_at"::date
	)
END;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD CONSTRAINT "contact_partners_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD CONSTRAINT "uq_contact_partners_company_user" UNIQUE("company_id","user_id");

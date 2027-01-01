ALTER TABLE "cash_book_desks" ALTER COLUMN "accountant" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cash_book_desks" ALTER COLUMN "accepted_on" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cash_book_desks" ALTER COLUMN "acceptance_reference" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ALTER COLUMN "relationship_total_eur" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ALTER COLUMN "statutory_amount_eur" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cash_book_vouchers" ALTER COLUMN "statutory_rule" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "salutation" text;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "first_name" text;--> statement-breakpoint
ALTER TABLE "contact_partners" ADD COLUMN "last_name" text;
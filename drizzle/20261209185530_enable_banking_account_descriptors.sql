ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "account_name" text;--> statement-breakpoint
ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "product" text;--> statement-breakpoint
ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "cash_account_type" text;--> statement-breakpoint
ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "usage" text;--> statement-breakpoint
ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "iban_tail" text;--> statement-breakpoint
ALTER TABLE "finance_enable_banking_consent_accounts" ADD COLUMN "details_checked_at" timestamp with time zone;
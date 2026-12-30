ALTER TABLE "contracts" ADD COLUMN "monthly_amount" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_monthly_amount" CHECK ("contracts"."monthly_amount" >= 0);
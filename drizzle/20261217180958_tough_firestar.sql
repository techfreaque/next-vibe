ALTER TABLE "leads" ADD COLUMN "public_rules_accepted_at" timestamp;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "public_rules_version" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "public_rules_accepted_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "public_rules_version" integer;
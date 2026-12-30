ALTER TABLE "credit_transactions" VALIDATE CONSTRAINT "credit_transactions_spending_user_id_users_id_fk";--> statement-breakpoint
ALTER TABLE "credit_holds" VALIDATE CONSTRAINT "credit_holds_spending_user_id_users_id_fk";--> statement-breakpoint
-- Atlas may already have the small hold index from the original migration.
DROP INDEX IF EXISTS "idx_credit_holds_spending_user";--> statement-breakpoint
CREATE INDEX CONCURRENTLY "idx_credit_holds_spending_user" ON "credit_holds" USING btree ("spending_user_id","expires_at") WHERE "credit_holds"."spending_user_id" IS NOT NULL;

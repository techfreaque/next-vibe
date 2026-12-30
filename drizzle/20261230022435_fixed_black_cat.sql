ALTER TABLE "credit_holds" ADD COLUMN "spending_user_id" uuid;--> statement-breakpoint
ALTER TABLE "credit_transactions" ADD COLUMN "spending_user_id" uuid;--> statement-breakpoint
ALTER TABLE "chat_settings" ADD COLUMN "monthly_credit_limit" integer;--> statement-breakpoint
ALTER TABLE "credit_holds" ADD CONSTRAINT "credit_holds_spending_user_id_users_id_fk" FOREIGN KEY ("spending_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_transactions" ADD CONSTRAINT "credit_transactions_spending_user_id_users_id_fk" FOREIGN KEY ("spending_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_credit_holds_spending_user" ON "credit_holds" USING btree ("spending_user_id","expires_at") WHERE "credit_holds"."spending_user_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_transactions_spending_user" ON "credit_transactions" USING btree ("spending_user_id","created_at") WHERE "credit_transactions"."spending_user_id" IS NOT NULL;
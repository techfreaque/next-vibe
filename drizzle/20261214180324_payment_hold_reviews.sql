CREATE TABLE "payment_hold_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_payment_id" text NOT NULL,
	"payment_transaction_id" uuid,
	"user_id" uuid,
	"decision" text NOT NULL,
	"reason" text NOT NULL,
	"score" integer,
	"level" text,
	"outcome" text NOT NULL,
	"provider_error" text,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"notice_claimed_at" timestamp with time zone,
	"notice_sent_at" timestamp with time zone,
	CONSTRAINT "payment_hold_reviews_provider_payment_id_unique" UNIQUE("provider_payment_id")
);
--> statement-breakpoint
ALTER TABLE "payment_hold_reviews" ADD CONSTRAINT "payment_hold_reviews_payment_transaction_id_payment_transactions_id_fk" FOREIGN KEY ("payment_transaction_id") REFERENCES "public"."payment_transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_hold_reviews" ADD CONSTRAINT "payment_hold_reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_hold_reviews_transaction_idx" ON "payment_hold_reviews" USING btree ("payment_transaction_id");--> statement-breakpoint
CREATE INDEX "payment_hold_reviews_decided_idx" ON "payment_hold_reviews" USING btree ("decided_at");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_disputes_transaction_dispute_idx" ON "payment_disputes" USING btree ("transaction_id","provider_dispute_id");--> statement-breakpoint
-- Issuer alerts the provider refunded at once (Whop dispute protection) left
-- no dispute row: record them so the dispute rate and risk scoring see them.
INSERT INTO "payment_disputes" ("user_id", "deleted_user_ref", "transaction_id", "provider_dispute_id", "amount", "currency", "status", "reason", "metadata", "created_at", "updated_at")
SELECT DISTINCT ON (t."id")
	t."user_id", t."deleted_user_ref", t."id",
	'issuer_alert:' || coalesce(t."provider_payment_intent_id", r."provider_refund_id"),
	CASE WHEN r."currency" = t."currency" THEN r."amount" ELSE t."amount" END,
	t."currency", 'enums.disputeStatus.chargeRefunded', 'dispute_alert',
	jsonb_build_object('provider', t."provider", 'source', 'backfill'),
	r."created_at", r."created_at"
FROM "payment_refunds" r
JOIN "payment_transactions" t ON t."id" = r."transaction_id"
WHERE r."metadata"->>'issuerAlert' = 'true' OR r."metadata"->>'providerReason' = 'dispute_alert'
ORDER BY t."id", r."created_at"
ON CONFLICT ("transaction_id", "provider_dispute_id") DO NOTHING;

CREATE TABLE "credit_payment_grants" (
	"payment_transaction_id" uuid PRIMARY KEY NOT NULL,
	"transaction_id" uuid,
	"pack_id" uuid,
	"credits" numeric(16, 6) NOT NULL,
	"grant_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "credit_payment_grants" ADD CONSTRAINT "credit_payment_grants_payment_transaction_id_payment_transactions_id_fk" FOREIGN KEY ("payment_transaction_id") REFERENCES "public"."payment_transactions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_payment_grants" ADD CONSTRAINT "credit_payment_grants_transaction_id_credit_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."credit_transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_credit_payment_grants_transaction" ON "credit_payment_grants" USING btree ("transaction_id");--> statement-breakpoint
-- Underpaid deposits booked by hand before this table existed.
INSERT INTO "credit_payment_grants" ("payment_transaction_id", "transaction_id", "pack_id", "credits", "grant_reason", "created_at")
SELECT DISTINCT ON (payment.id) payment.id, ledger.id, coalesce(audit.pack_id, ledger.pack_id), audit.amount, audit.grant_reason, audit.created_at
FROM "payment_transactions" payment
CROSS JOIN LATERAL jsonb_each(payment.metadata->'nowpaymentsPartialCredits') receipt
JOIN "credit_transactions" ledger ON ledger.id::text = receipt.value->>'grantTransactionId'
JOIN "credit_grant_audit" audit ON audit.transaction_id = ledger.id AND audit.amount > 0
WHERE jsonb_typeof(payment.metadata->'nowpaymentsPartialCredits') = 'object'
ORDER BY payment.id, audit.created_at
ON CONFLICT DO NOTHING;

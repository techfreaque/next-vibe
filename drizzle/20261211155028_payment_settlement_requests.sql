CREATE TABLE "payment_settlement_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"document_id" uuid NOT NULL,
	"request_key" text NOT NULL,
	"request_digest" text NOT NULL,
	"journal_entry_id" uuid,
	"response" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_payment_settlement_request_key" UNIQUE("company_id","request_key")
);
--> statement-breakpoint
ALTER TABLE "payment_settlement_requests" ADD CONSTRAINT "payment_settlement_requests_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
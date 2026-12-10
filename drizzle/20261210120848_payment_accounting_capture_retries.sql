CREATE TABLE "payment_accounting_capture_retries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text NOT NULL,
	"provider_event_id" text NOT NULL,
	"event_type" text NOT NULL,
	"event_data" jsonb NOT NULL,
	"stage" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"evidence_id" uuid,
	"last_outcome" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_accounting_capture_retry_event" UNIQUE("provider","provider_event_id")
);
--> statement-breakpoint
CREATE INDEX "idx_payment_accounting_capture_retry_due" ON "payment_accounting_capture_retries" USING btree ("status","next_attempt_at");
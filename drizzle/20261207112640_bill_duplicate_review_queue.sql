CREATE TABLE "bill_duplicate_review_queue" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"due_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone,
	"report" jsonb
);
--> statement-breakpoint
ALTER TABLE "bill_duplicate_review_queue" ADD CONSTRAINT "bill_duplicate_review_queue_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bill_duplicate_review_due_idx" ON "bill_duplicate_review_queue" USING btree ("due_at","company_id");
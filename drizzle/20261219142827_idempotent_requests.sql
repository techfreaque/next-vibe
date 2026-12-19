CREATE TABLE "idempotent_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"lead_id" uuid,
	"endpoint" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text NOT NULL,
	"response" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"settled_at" timestamp,
	CONSTRAINT "idempotent_requests_single_owner" CHECK (num_nonnulls("idempotent_requests"."user_id", "idempotent_requests"."lead_id") = 1)
);
--> statement-breakpoint
ALTER TABLE "idempotent_requests" ADD CONSTRAINT "idempotent_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "idempotent_requests" ADD CONSTRAINT "idempotent_requests_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "idempotent_requests_user_key_idx" ON "idempotent_requests" USING btree ("user_id","endpoint","idempotency_key") WHERE "idempotent_requests"."user_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "idempotent_requests_lead_key_idx" ON "idempotent_requests" USING btree ("lead_id","endpoint","idempotency_key") WHERE "idempotent_requests"."lead_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idempotent_requests_created_idx" ON "idempotent_requests" USING btree ("created_at");
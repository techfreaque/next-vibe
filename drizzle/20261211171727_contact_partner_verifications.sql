CREATE TABLE "contact_partner_verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"check_kind" text NOT NULL,
	"provider" text NOT NULL,
	"status" text NOT NULL,
	"subject" text,
	"source_date" text,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"checked_at" timestamp DEFAULT now() NOT NULL,
	"checked_by_user_id" uuid
);
--> statement-breakpoint
ALTER TABLE "contact_partner_verifications" ADD CONSTRAINT "contact_partner_verifications_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_partner_verifications" ADD CONSTRAINT "contact_partner_verifications_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_partner_verifications" ADD CONSTRAINT "contact_partner_verifications_checked_by_user_id_users_id_fk" FOREIGN KEY ("checked_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_contact_partner_verifications_partner" ON "contact_partner_verifications" USING btree ("company_id","partner_id","check_kind","checked_at");--> statement-breakpoint
CREATE INDEX "idx_contact_partner_verifications_company_status" ON "contact_partner_verifications" USING btree ("company_id","status");
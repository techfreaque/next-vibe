ALTER TABLE "payment_risk_appeals" ALTER COLUMN "message" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "payment_risk_appeals" ADD COLUMN "card_details_match" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "payment_risk_appeals" ADD COLUMN "verification_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_risk_appeals" ADD CONSTRAINT "payment_risk_appeals_verification_id_api_unlock_verifications_id_fk" FOREIGN KEY ("verification_id") REFERENCES "public"."api_unlock_verifications"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_risk_appeals" ADD CONSTRAINT "payment_risk_appeals_verification_id_unique" UNIQUE("verification_id");
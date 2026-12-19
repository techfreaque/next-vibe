CREATE TABLE "api_unlock_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"card_wait_days_override" integer,
	"updated_by" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "api_unlock_verifications" ADD COLUMN "reviewer" text DEFAULT 'enums.reviewer.ai' NOT NULL;--> statement-breakpoint
ALTER TABLE "api_unlock_settings" ADD CONSTRAINT "api_unlock_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "api_unlock_settings" ADD CONSTRAINT "api_unlock_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE TABLE "api_unlock_review_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"verification_id" uuid NOT NULL,
	"role" text NOT NULL,
	"mime" text NOT NULL,
	"contents" "bytea" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "api_unlock_review_files" ADD CONSTRAINT "api_unlock_review_files_verification_id_api_unlock_verifications_id_fk" FOREIGN KEY ("verification_id") REFERENCES "public"."api_unlock_verifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "api_unlock_review_files_verification_idx" ON "api_unlock_review_files" USING btree ("verification_id");
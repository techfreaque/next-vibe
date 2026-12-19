ALTER TABLE "studio_generations" ADD COLUMN "recovered_at" timestamp;--> statement-breakpoint
ALTER TABLE "studio_generations" ADD COLUMN "recovered_by" uuid;--> statement-breakpoint
ALTER TABLE "studio_generations" ADD CONSTRAINT "studio_generations_recovered_by_users_id_fk" FOREIGN KEY ("recovered_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
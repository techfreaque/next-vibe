CREATE TABLE "datev_imports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"filename" text NOT NULL,
	"sha256" text NOT NULL,
	"date_from" date NOT NULL,
	"date_to" date NOT NULL,
	"booking_count" integer NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "datev_imports_file_key" UNIQUE("company_id","sha256")
);
--> statement-breakpoint
ALTER TABLE "datev_imports" ADD CONSTRAINT "datev_imports_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_imports" ADD CONSTRAINT "datev_imports_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
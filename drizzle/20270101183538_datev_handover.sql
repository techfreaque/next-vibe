CREATE TABLE "datev_accounts" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"datev_account" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "datev_exports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"date_from" date NOT NULL,
	"date_to" date NOT NULL,
	"filename" text NOT NULL,
	"sha256" text NOT NULL,
	"booking_count" integer NOT NULL,
	"document_count" integer NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "datev_partner_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"partner_id" uuid,
	"side" text NOT NULL,
	"number" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "datev_partner_accounts_number_key" UNIQUE("company_id","number"),
	CONSTRAINT "datev_partner_accounts_partner_key" UNIQUE("company_id","partner_id","side")
);
--> statement-breakpoint
CREATE TABLE "datev_settings" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"consultant_number" integer,
	"client_number" integer,
	"account_length" integer DEFAULT 4 NOT NULL,
	"updated_by_user_id" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "datev_accounts" ADD CONSTRAINT "datev_accounts_account_id_account_nodes_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_accounts" ADD CONSTRAINT "datev_accounts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_exports" ADD CONSTRAINT "datev_exports_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_exports" ADD CONSTRAINT "datev_exports_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_partner_accounts" ADD CONSTRAINT "datev_partner_accounts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_partner_accounts" ADD CONSTRAINT "datev_partner_accounts_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_settings" ADD CONSTRAINT "datev_settings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "datev_settings" ADD CONSTRAINT "datev_settings_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "datev_accounts_company_idx" ON "datev_accounts" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "datev_exports_company_idx" ON "datev_exports" USING btree ("company_id","created_at");
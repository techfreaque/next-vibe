CREATE TABLE "contract_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"document_type" text NOT NULL,
	"document_id" uuid NOT NULL,
	"linked_by_user_id" uuid,
	"linked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contract_milestones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"title" text NOT NULL,
	"due_date" date,
	"amount" numeric(14, 2),
	"status" text DEFAULT 'enums.milestoneStatus.open' NOT NULL,
	"completed_at" timestamp,
	"completed_by_user_id" uuid,
	"document_id" uuid,
	"note" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "contract_milestones_amount" CHECK ("contract_milestones"."amount" IS NULL OR "contract_milestones"."amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "contract_price_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"product_id" uuid,
	"description" text NOT NULL,
	"unit" text,
	"unit_price" numeric(14, 4) NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "contract_price_lines_price" CHECK ("contract_price_lines"."unit_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "contract_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contract_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"event" text NOT NULL,
	"snapshot" jsonb NOT NULL,
	"note" text,
	"changed_by_user_id" uuid,
	"changed_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contracts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"contract_number" text NOT NULL,
	"kind" text NOT NULL,
	"partner_id" uuid NOT NULL,
	"project_id" uuid,
	"title" text NOT NULL,
	"status" text DEFAULT 'enums.status.draft' NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"notice_days" integer DEFAULT 0 NOT NULL,
	"reminder_days" integer DEFAULT 30 NOT NULL,
	"auto_renew" boolean DEFAULT false NOT NULL,
	"renewal_months" integer,
	"currency" text NOT NULL,
	"total_value" numeric(14, 2),
	"price_tolerance_percent" numeric(6, 2) DEFAULT '0' NOT NULL,
	"terms" text,
	"version" integer DEFAULT 1 NOT NULL,
	"owner_user_id" uuid,
	"signed_at" timestamp,
	"signed_by_user_id" uuid,
	"terminated_at" timestamp,
	"termination_reason" text,
	"reminder_sent_for" date,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "contracts_currency" CHECK ("contracts"."currency" ~ '^[A-Z]{3}$'),
	CONSTRAINT "contracts_dates" CHECK ("contracts"."end_date" IS NULL OR "contracts"."end_date" >= "contracts"."start_date"),
	CONSTRAINT "contracts_days" CHECK ("contracts"."notice_days" >= 0 AND "contracts"."reminder_days" >= 0),
	CONSTRAINT "contracts_renewal" CHECK (NOT "contracts"."auto_renew" OR ("contracts"."renewal_months" IS NOT NULL AND "contracts"."renewal_months" > 0)),
	CONSTRAINT "contracts_tolerance" CHECK ("contracts"."price_tolerance_percent" >= 0 AND "contracts"."price_tolerance_percent" <= 100)
);
--> statement-breakpoint
ALTER TABLE "contract_documents" ADD CONSTRAINT "contract_documents_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_documents" ADD CONSTRAINT "contract_documents_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_documents" ADD CONSTRAINT "contract_documents_linked_by_user_id_users_id_fk" FOREIGN KEY ("linked_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_milestones" ADD CONSTRAINT "contract_milestones_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_milestones" ADD CONSTRAINT "contract_milestones_completed_by_user_id_users_id_fk" FOREIGN KEY ("completed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_price_lines" ADD CONSTRAINT "contract_price_lines_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_revisions" ADD CONSTRAINT "contract_revisions_contract_id_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract_revisions" ADD CONSTRAINT "contract_revisions_changed_by_user_id_users_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_partner_id_contact_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."contact_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_signed_by_user_id_users_id_fk" FOREIGN KEY ("signed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_contract_documents_document" ON "contract_documents" USING btree ("company_id","document_type","document_id");--> statement-breakpoint
CREATE INDEX "idx_contract_documents_contract" ON "contract_documents" USING btree ("contract_id");--> statement-breakpoint
CREATE INDEX "idx_contract_milestones_contract" ON "contract_milestones" USING btree ("contract_id");--> statement-breakpoint
CREATE INDEX "idx_contract_price_lines_contract" ON "contract_price_lines" USING btree ("contract_id");--> statement-breakpoint
CREATE INDEX "idx_contract_revisions_contract" ON "contract_revisions" USING btree ("contract_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_contracts_company_number" ON "contracts" USING btree ("company_id","contract_number");--> statement-breakpoint
CREATE INDEX "idx_contracts_company_status_end" ON "contracts" USING btree ("company_id","status","end_date");--> statement-breakpoint
CREATE INDEX "idx_contracts_partner" ON "contracts" USING btree ("partner_id");
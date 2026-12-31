CREATE TABLE "vibewerk_cloud_domains" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"domain" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_vibewerk_cloud_domains_domain" UNIQUE("domain")
);
--> statement-breakpoint
CREATE TABLE "vibewerk_cloud_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"seller_company_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"instance_name" text NOT NULL,
	"payment_method" text NOT NULL,
	"status" text NOT NULL,
	"assignee_user_id" uuid,
	"checklist" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text,
	"invoice_id" uuid,
	"schedule_id" uuid,
	"locale" text NOT NULL,
	"paid_at" timestamp,
	"ready_at" timestamp,
	"paused_at" timestamp,
	"ended_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vibewerk_cloud_domains" ADD CONSTRAINT "vibewerk_cloud_domains_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vibewerk_cloud_orders" ADD CONSTRAINT "vibewerk_cloud_orders_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vibewerk_cloud_orders" ADD CONSTRAINT "vibewerk_cloud_orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vibewerk_cloud_orders" ADD CONSTRAINT "vibewerk_cloud_orders_seller_company_id_companies_id_fk" FOREIGN KEY ("seller_company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vibewerk_cloud_orders" ADD CONSTRAINT "vibewerk_cloud_orders_assignee_user_id_users_id_fk" FOREIGN KEY ("assignee_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_vibewerk_cloud_orders_name" ON "vibewerk_cloud_orders" USING btree ("instance_name") WHERE status <> 'enums.status.ended';--> statement-breakpoint
CREATE UNIQUE INDEX "uq_vibewerk_cloud_orders_company" ON "vibewerk_cloud_orders" USING btree ("company_id") WHERE status <> 'enums.status.ended';--> statement-breakpoint
CREATE INDEX "idx_vibewerk_cloud_orders_status" ON "vibewerk_cloud_orders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_vibewerk_cloud_orders_user" ON "vibewerk_cloud_orders" USING btree ("user_id");
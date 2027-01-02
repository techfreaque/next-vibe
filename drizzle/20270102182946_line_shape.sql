ALTER TABLE "payment_estimate_lines" ADD COLUMN "unit" text;--> statement-breakpoint
ALTER TABLE "payment_estimate_lines" ADD COLUMN "position_number" text;--> statement-breakpoint
ALTER TABLE "payment_estimate_lines" ADD COLUMN "section" text;--> statement-breakpoint
ALTER TABLE "payment_estimates" ADD COLUMN "project_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_invoice_lines" ADD COLUMN "unit" text;--> statement-breakpoint
ALTER TABLE "payment_invoice_lines" ADD COLUMN "position_number" text;--> statement-breakpoint
ALTER TABLE "payment_invoice_lines" ADD COLUMN "section" text;--> statement-breakpoint
ALTER TABLE "sales_order_lines" ADD COLUMN "unit" text;--> statement-breakpoint
ALTER TABLE "sales_order_lines" ADD COLUMN "position_number" text;--> statement-breakpoint
ALTER TABLE "sales_order_lines" ADD COLUMN "section" text;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD COLUMN "project_id" uuid;--> statement-breakpoint
ALTER TABLE "payment_estimates" ADD CONSTRAINT "payment_estimates_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
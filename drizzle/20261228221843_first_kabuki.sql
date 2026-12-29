CREATE TABLE "sense_dashboards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dashboard" text NOT NULL,
	"company_id" uuid,
	"user_id" uuid,
	"blocks" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sense_dashboards_owner" UNIQUE NULLS NOT DISTINCT("dashboard","company_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "sense_dashboards" ADD CONSTRAINT "sense_dashboards_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sense_dashboards_user" ON "sense_dashboards" USING btree ("user_id");
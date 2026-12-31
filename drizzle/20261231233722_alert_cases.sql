CREATE TABLE "alert_case_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid NOT NULL,
	"event" text NOT NULL,
	"facts" jsonb NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"mailed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "alert_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"case_key" text NOT NULL,
	"state" text DEFAULT 'enums.state.open' NOT NULL,
	"severity" integer NOT NULL,
	"causes" jsonb NOT NULL,
	"facts" jsonb NOT NULL,
	"root_message_id" text,
	"opened_at" timestamp with time zone NOT NULL,
	"seen_at" timestamp with time zone NOT NULL,
	"calm_since" timestamp with time zone,
	"solved_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "alert_case_events" ADD CONSTRAINT "alert_case_events_case_id_alert_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."alert_cases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_alert_case_events_case" ON "alert_case_events" USING btree ("case_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_alert_cases_open" ON "alert_cases" USING btree ("kind","case_key") WHERE "alert_cases"."solved_at" IS NULL;--> statement-breakpoint
CREATE INDEX "idx_alert_cases_seen" ON "alert_cases" USING btree ("seen_at");
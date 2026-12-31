CREATE TABLE "credit_limit_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"window" text NOT NULL,
	"amount" numeric(16, 6) NOT NULL,
	"reason" text NOT NULL,
	"status" text DEFAULT 'enums.requestStatus.open' NOT NULL,
	"answer" text,
	"decided_by" uuid,
	"decided_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "credit_limit_settings" (
	"singleton" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"time_zone" text NOT NULL,
	CONSTRAINT "credit_limit_settings_singleton" CHECK ("credit_limit_settings"."singleton")
);
--> statement-breakpoint
CREATE TABLE "credit_limits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"window" text NOT NULL,
	"amount" numeric(16, 6),
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "uq_credit_limits_user_window" UNIQUE NULLS NOT DISTINCT("user_id","window"),
	CONSTRAINT "credit_limits_amount" CHECK ("credit_limits"."amount" >= 0)
);
--> statement-breakpoint
ALTER TABLE "credit_limit_requests" ADD CONSTRAINT "credit_limit_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_limit_requests" ADD CONSTRAINT "credit_limit_requests_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credit_limits" ADD CONSTRAINT "credit_limits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_credit_limit_requests_open" ON "credit_limit_requests" USING btree ("user_id") WHERE "credit_limit_requests"."decided_at" IS NULL;--> statement-breakpoint
CREATE INDEX "idx_credit_limit_requests_user" ON "credit_limit_requests" USING btree ("user_id","created_at");
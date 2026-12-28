CREATE TABLE "visitor_facts" (
	"lead_id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp NOT NULL,
	"country" text,
	"locale_country" text,
	"browser_language" text,
	"browser_languages" text,
	"device" text,
	"browser" text,
	"os" text,
	"bot_family" text NOT NULL,
	"ip_prefix" text,
	"ua_fp" text,
	"channel_type" text,
	"channel" text,
	"source" text,
	"medium" text,
	"campaign" text,
	"referrer_host" text,
	"landing_path" text,
	"ref_code" text,
	"user_id" uuid,
	"email_verified" boolean NOT NULL,
	"signed_up_at" timestamp,
	"first_chat_at" timestamp,
	"lead_first_chat_at" timestamp,
	"first_paid_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "visitor_facts" ADD CONSTRAINT "visitor_facts_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visitor_facts" ADD CONSTRAINT "visitor_facts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_visitor_facts_created_at" ON "visitor_facts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_visitor_facts_user_id" ON "visitor_facts" USING btree ("user_id");
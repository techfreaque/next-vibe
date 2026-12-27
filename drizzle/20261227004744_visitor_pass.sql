CREATE TABLE "visitor_pass_exchanges" (
	"lead_id" uuid PRIMARY KEY NOT NULL,
	"network_hash" text NOT NULL,
	"browser" text NOT NULL,
	"exchanged_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitor_pass_start" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"started_at" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "pass_version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "pass_seen_at" timestamp;--> statement-breakpoint
ALTER TABLE "visitor_pass_exchanges" ADD CONSTRAINT "visitor_pass_exchanges_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
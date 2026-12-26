CREATE TABLE "incognito_chat_viewers" (
	"thread_id" uuid NOT NULL,
	"owner_lead_id" uuid NOT NULL,
	"viewer_lead_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "incognito_chat_viewers_thread_id_owner_lead_id_viewer_lead_id_pk" PRIMARY KEY("thread_id","owner_lead_id","viewer_lead_id")
);
--> statement-breakpoint
ALTER TABLE "incognito_chat_viewers" ADD CONSTRAINT "incognito_chat_viewers_viewer_lead_id_leads_id_fk" FOREIGN KEY ("viewer_lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "incognito_chat_viewers_viewer_idx" ON "incognito_chat_viewers" USING btree ("viewer_lead_id");

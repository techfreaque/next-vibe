CREATE TABLE "thread_share_link_readers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"share_link_id" uuid NOT NULL,
	"user_id" uuid,
	"lead_id" uuid,
	"opened_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "thread_share_link_readers_one_reader" CHECK (num_nonnulls("thread_share_link_readers"."user_id", "thread_share_link_readers"."lead_id") = 1)
);
--> statement-breakpoint
ALTER TABLE "thread_share_link_readers" ADD CONSTRAINT "thread_share_link_readers_share_link_id_thread_share_links_id_fk" FOREIGN KEY ("share_link_id") REFERENCES "public"."thread_share_links"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thread_share_link_readers" ADD CONSTRAINT "thread_share_link_readers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thread_share_link_readers" ADD CONSTRAINT "thread_share_link_readers_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "thread_share_link_readers_user_idx" ON "thread_share_link_readers" USING btree ("user_id","share_link_id");--> statement-breakpoint
CREATE UNIQUE INDEX "thread_share_link_readers_lead_idx" ON "thread_share_link_readers" USING btree ("lead_id","share_link_id");--> statement-breakpoint
CREATE INDEX "thread_share_link_readers_link_idx" ON "thread_share_link_readers" USING btree ("share_link_id");--> statement-breakpoint
-- A chat that left the shared folder comes back with a new address, so its old links end.
UPDATE "thread_share_links" AS link SET "active" = false, "updated_at" = now() FROM "chat_threads" AS thread WHERE thread."id" = link."thread_id" AND link."active" AND thread."root_folder_id" <> 'shared';

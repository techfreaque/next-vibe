ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "uncensored_underage_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "uncensored_underage_at" timestamp;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_lead_lead_links_strong_lead1" ON "lead_lead_links" USING btree ("lead_id_1","lead_id_2") WHERE "lead_lead_links"."link_reason" <> 'ip_match';--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_lead_lead_links_strong_lead2" ON "lead_lead_links" USING btree ("lead_id_2","lead_id_1") WHERE "lead_lead_links"."link_reason" <> 'ip_match';--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_leads_converted_user" ON "leads" USING btree ("converted_user_id","id") WHERE "leads"."converted_user_id" IS NOT NULL;

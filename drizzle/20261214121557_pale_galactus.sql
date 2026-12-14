CREATE INDEX IF NOT EXISTS "idx_lead_lead_links_lead2_lead1" ON "lead_lead_links" USING btree ("lead_id_2","lead_id_1");--> statement-breakpoint
DROP INDEX IF EXISTS "idx_lead_lead_links_lead2";--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_leads_active_guest_created_at" ON "leads" USING btree ("created_at") WHERE "leads"."is_bot" = false AND "leads"."converted_user_id" IS NULL;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_user_roles_user_id" ON "user_roles" USING btree ("user_id");
CREATE INDEX IF NOT EXISTS "idx_leads_email_lower" ON "leads" USING btree (lower(btrim("email"))) WHERE "leads"."email" IS NOT NULL;

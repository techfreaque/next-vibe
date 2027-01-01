-- Public names are unique from here on. The version before knows nothing of the
-- column: it leaves it empty and keeps working. The index is built while the
-- column is empty; 20270101165500_public_name_keys fills it.
ALTER TABLE "users" ADD COLUMN "public_name_key" text;--> statement-breakpoint
CREATE UNIQUE INDEX CONCURRENTLY "users_public_name_key_unique" ON "users" USING btree ("public_name_key");

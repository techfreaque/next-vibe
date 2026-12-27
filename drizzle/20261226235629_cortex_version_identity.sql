-- A version belongs to the file at its path only if it was written while that file existed. The others keep null.
-- Matched before the first ALTER, so saving a file waits only for the short part.
CREATE TEMP TABLE "cortex_version_owner" ON COMMIT DROP AS SELECT r."id" AS "revision_id", n."id" AS "node_id" FROM "cortex_node_revisions" AS r JOIN "cortex_nodes" AS n ON n."user_id" = r."user_id" AND n."path" = r."path" WHERE (r."path" LIKE '/documents/%' OR r."path" LIKE '/memories/%') AND r."created_at" >= n."created_at" - interval '5 seconds';--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "node_id" uuid;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "change_set_id" uuid;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "previous_path" text;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "protection_mode" text;--> statement-breakpoint
CREATE INDEX "cortex_node_revisions_node_idx" ON "cortex_node_revisions" USING btree ("node_id","created_at");--> statement-breakpoint
UPDATE "cortex_node_revisions" AS r SET "node_id" = o."node_id" FROM "cortex_version_owner" AS o WHERE r."id" = o."revision_id" AND r."node_id" IS NULL;

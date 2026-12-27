ALTER TABLE "cortex_node_revisions" ADD COLUMN "node_id" uuid;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "change_set_id" uuid;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "previous_path" text;--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD COLUMN "protection_mode" text;--> statement-breakpoint
CREATE INDEX "cortex_node_revisions_node_idx" ON "cortex_node_revisions" USING btree ("node_id","created_at");--> statement-breakpoint
-- A version belongs to the file at its path only if it was written while that file existed. The others keep null.
UPDATE "cortex_node_revisions" AS r SET "node_id" = n."id" FROM "cortex_nodes" AS n WHERE n."user_id" = r."user_id" AND n."path" = r."path" AND r."node_id" IS NULL AND (r."path" LIKE '/documents/%' OR r."path" LIKE '/memories/%') AND r."created_at" >= n."created_at" - interval '5 seconds';

-- Hold the table lock through cleanup and constraint creation so a writer
-- cannot reintroduce a duplicate between them.
LOCK TABLE "pipeline_datapoints" IN ACCESS EXCLUSIVE MODE;--> statement-breakpoint
-- Drop the legacy index before scanning. It can miss matching rows even when
-- its PostgreSQL catalog flags report it as valid.
DROP INDEX IF EXISTS "public"."idx_pipeline_datapoints_unique";--> statement-breakpoint
-- The graph executor recomputes complete buckets and the writer replaces both
-- value and metadata. Summing duplicates would count the same bucket again.
-- Historical rows only record insertion time. Keep the newest inserted row,
-- using its UUID as a deterministic tie breaker when insertion times match.
WITH ranked AS (
  SELECT "id", row_number() OVER (
    PARTITION BY "node_id", "graph_id", "timestamp"
    ORDER BY "created_at" DESC, "id" DESC
  ) AS position
  FROM "pipeline_datapoints"
)
DELETE FROM "pipeline_datapoints" AS point
USING ranked
WHERE point."id" = ranked."id" AND ranked.position > 1;--> statement-breakpoint
ALTER TABLE "pipeline_datapoints" ADD CONSTRAINT "idx_pipeline_datapoints_unique" UNIQUE NULLS NOT DISTINCT ("node_id", "graph_id", "timestamp");

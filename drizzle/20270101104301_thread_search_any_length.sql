-- The old index on "cortex_nodes" stays until the next release: without it the version before needs 1.2 s
-- instead of 0.1 s for a search of the largest account, during a rollout and after a way back.
DROP INDEX IF EXISTS "chat_threads_search_vector_idx";--> statement-breakpoint
CREATE INDEX CONCURRENTLY "chat_threads_search_idx" ON "chat_threads" USING gin (to_tsvector('english', "title" || ' ' || COALESCE("description", '') || ' ' || left(COALESCE("system_prompt", ''), 120000)));
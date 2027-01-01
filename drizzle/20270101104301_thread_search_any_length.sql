DROP INDEX IF EXISTS "cortex_nodes_content_search_idx";--> statement-breakpoint
DROP INDEX IF EXISTS "chat_threads_search_vector_idx";--> statement-breakpoint
CREATE INDEX CONCURRENTLY "chat_threads_search_idx" ON "chat_threads" USING gin (to_tsvector('english', "title" || ' ' || COALESCE("description", '') || ' ' || left(COALESCE("system_prompt", ''), 120000)));
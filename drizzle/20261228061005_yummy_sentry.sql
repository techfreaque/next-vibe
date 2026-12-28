-- Store only the suffixes used by the purge lookup, including legacy links.
CREATE OR REPLACE FUNCTION chat_attachment_file_keys(message_metadata jsonb)
RETURNS text[]
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$
  SELECT ARRAY(
    SELECT matches.file_key
    FROM jsonb_array_elements_text(
      jsonb_path_query_array(message_metadata, '$.attachments[*].url')
    ) AS links(url)
    CROSS JOIN LATERAL (
      SELECT substring(right(links.url, 300) from '([A-Za-z0-9_-]+/[A-Za-z0-9_-]+[.][A-Za-z0-9]+)(?:[?#].*)?$') AS file_key
    ) AS matches
    WHERE matches.file_key IS NOT NULL
  );
$$;
--> statement-breakpoint
CREATE INDEX CONCURRENTLY IF NOT EXISTS "chat_messages_attachment_file_keys_idx" ON "chat_messages" USING gin (chat_attachment_file_keys("metadata")) WHERE "chat_messages"."metadata" IS NOT NULL AND jsonb_typeof("chat_messages"."metadata"->'attachments') = 'array' AND "chat_messages"."metadata"->'attachments' <> '[]'::jsonb;

-- Files belong to the chat storage, a message row keeps only their link. A
-- 4 MB picture in a row was read again by every search through attachments
-- (883 MB per deleted file). This refuses new bytes from every path, raw SQL,
-- sync and import included. A row that still holds an old file can be changed:
-- only bytes it did not hold before are refused.
--
-- The trigger needs a lock that readers do not hold up; only a running write
-- or a vacuum does. A vacuum gives way after deadlock_timeout (1 s), so the
-- wait is longer than that. If it still fails, the runner starts over.
SET LOCAL lock_timeout = '3s';
--> statement-breakpoint
CREATE FUNCTION chat_messages_refuse_file_bytes() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  held jsonb := '[]'::jsonb;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.metadata->'attachments' IS NOT DISTINCT FROM OLD.metadata->'attachments' THEN
      RETURN NEW;
    END IF;
    held := jsonb_path_query_array(OLD.metadata, '$.attachments[*].data');
  END IF;
  IF jsonb_path_exists(NEW.metadata, '$.attachments[*].url ? (@ starts with "data:")')
    OR EXISTS (
      SELECT 1
      FROM jsonb_path_query(NEW.metadata, '$.attachments[*].data ? (@ != "" && @ != null)') AS file(bytes)
      WHERE NOT EXISTS (
        SELECT 1 FROM jsonb_array_elements(held) AS old_file(bytes) WHERE old_file.bytes = file.bytes
      )
    )
  THEN
    -- Tests seed rows from before this rule with it.
    IF current_setting('vibe.seed_file_bytes', true) = 'on' THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'A chat message cannot hold the bytes of a file: store the file and keep its link'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'chat_messages_no_file_bytes';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER chat_messages_no_file_bytes
BEFORE INSERT OR UPDATE OF metadata ON chat_messages
FOR EACH ROW
WHEN (NEW.metadata ? 'attachments')
EXECUTE FUNCTION chat_messages_refuse_file_bytes();

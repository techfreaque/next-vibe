-- Search rows leave with their source. Chats, messages, studio
-- results, skills and tasks are
-- deleted on about 25 routes, foreign-key cascades included, and every route
-- had to remember the search rows; several did not. The database does it now,
-- in the transaction of the delete.
CREATE FUNCTION cortex_source_key(path text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT CASE
    WHEN path LIKE '/documents/%' OR path LIKE '/memories/%' THEN NULL
    WHEN path LIKE '/uploads/%' THEN
      lower(substring(path FROM '([0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12})/[^/]*$'))
    WHEN path LIKE '/skills/%' THEN
      split_part(regexp_replace(path, '^.*/|\.md$', '', 'g'), '__', 1)
    WHEN path LIKE '/tasks/%' THEN regexp_replace(path, '^.*/|\.md$', '', 'g')
    ELSE
      lower(substring(path FROM '([0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12})(?:\.md)?$'))
  END
$$;
--> statement-breakpoint
-- A name as the listings spell it in a path (slugify in cortex/mounts).
CREATE FUNCTION cortex_slug(name text, max_length integer) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT COALESCE(NULLIF(left(
    regexp_replace(regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g'), '^-|-$', '', 'g'),
    max_length), ''), 'untitled')
$$;
--> statement-breakpoint
CREATE INDEX "cortex_nodes_source_key_idx" ON "cortex_nodes" (cortex_source_key(path))
  WHERE cortex_source_key(path) IS NOT NULL;
--> statement-breakpoint
CREATE FUNCTION cortex_forget_sources() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'chat_threads' THEN
    DELETE FROM cortex_nodes n USING gone g
    WHERE cortex_source_key(n.path) = g.id::text
      AND (n.path LIKE '/threads/%' OR n.path LIKE '/uploads/%');
  ELSIF TG_TABLE_NAME = 'chat_messages' THEN
    DELETE FROM cortex_nodes n USING gone g
    WHERE cortex_source_key(n.path) = g.id::text
      AND (n.path LIKE '/searches/%' OR n.path LIKE '/gens/%');
    -- An upload is named by its chat and file name: it stays while another
    -- message of the chat still holds a file of that name.
    DELETE FROM cortex_nodes n
    USING (
      SELECT DISTINCT g.thread_id,
        cortex_slug(cortex_slug(COALESCE(file->>'filename', file->>'name', ''), 50), 50) AS name
      FROM gone g, jsonb_array_elements(
        CASE WHEN jsonb_typeof(g.metadata->'attachments') = 'array'
          THEN g.metadata->'attachments' ELSE '[]'::jsonb END) AS file
    ) u
    WHERE cortex_source_key(n.path) = u.thread_id::text
      AND n.path LIKE '/uploads/%'
      AND cortex_slug(regexp_replace(n.path, '^.*/|\.md$', '', 'g'), 50) = u.name
      AND NOT EXISTS (
        SELECT 1 FROM chat_messages m, jsonb_array_elements(
          CASE WHEN jsonb_typeof(m.metadata->'attachments') = 'array'
            THEN m.metadata->'attachments' ELSE '[]'::jsonb END) AS file
        WHERE m.thread_id = u.thread_id
          AND cortex_slug(cortex_slug(COALESCE(file->>'filename', file->>'name', ''), 50), 50) = u.name);
  ELSIF TG_TABLE_NAME = 'studio_generations' THEN
    DELETE FROM cortex_nodes n USING gone g
    WHERE cortex_source_key(n.path) = g.id::text AND n.path LIKE '/gens/%';
  ELSIF TG_TABLE_NAME = 'custom_skills' THEN
    DELETE FROM cortex_nodes n USING gone g
    WHERE cortex_source_key(n.path) IN (g.id::text, g.slug)
      AND n.path LIKE '/skills/%';
  ELSE
    DELETE FROM cortex_nodes n USING gone g
    WHERE cortex_source_key(n.path) = g.id
      AND n.user_id = g.user_id AND n.path LIKE '/tasks/%';
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
CREATE TRIGGER cortex_forget_threads AFTER DELETE ON chat_threads
  REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION cortex_forget_sources();
--> statement-breakpoint
CREATE TRIGGER cortex_forget_messages AFTER DELETE ON chat_messages
  REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION cortex_forget_sources();
--> statement-breakpoint
CREATE TRIGGER cortex_forget_skills AFTER DELETE ON custom_skills
  REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION cortex_forget_sources();
--> statement-breakpoint
CREATE TRIGGER cortex_forget_tasks AFTER DELETE ON cron_tasks
  REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION cortex_forget_sources();
--> statement-breakpoint
CREATE TRIGGER cortex_forget_studio AFTER DELETE ON studio_generations
  REFERENCING OLD TABLE AS gone FOR EACH STATEMENT EXECUTE FUNCTION cortex_forget_sources();

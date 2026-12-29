ALTER TABLE "chat_folders" ADD COLUMN IF NOT EXISTS "standard_kind" text;
--> statement-breakpoint
ALTER TABLE "chat_folders" ADD COLUMN IF NOT EXISTS "use_standard_name" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "chat_threads" ADD COLUMN IF NOT EXISTS "legacy_run_folder_id" uuid;
--> statement-breakpoint
ALTER TABLE "chat_threads" ADD COLUMN IF NOT EXISTS "placement_updated_at" timestamp;
--> statement-breakpoint
WITH pulse_folders AS (
  SELECT f.id,
    CASE
      WHEN c.user_id = f.user_id AND c.task_input->>'skill' = 'thea-dreamer' THEN 'dreams'
      WHEN c.user_id = f.user_id AND c.task_input->>'skill' = 'hermes-autopilot' THEN 'autopilot'
      WHEN c.user_id IS NULL AND lower(c.display_name) = 'mama heartbeat'
        AND c.task_input->>'skill' = 'thea-mama' THEN 'mama'
    END AS kind,
    f.user_id,
    f.created_at
  FROM cron_tasks c
  JOIN chat_folders f ON f.id::text = c.task_input->>'subFolderId'
  WHERE f.root_folder_id = 'cron' AND f.user_id IS NOT NULL AND c.route_id = 'ai-run'
), chosen AS (
  SELECT DISTINCT ON (user_id, kind) id, user_id, kind
  FROM pulse_folders
  WHERE kind IS NOT NULL
  ORDER BY user_id, kind, created_at, id
)
UPDATE chat_folders f
SET standard_kind = c.kind,
    use_standard_name = f.name = CASE c.kind
      WHEN 'dreams' THEN 'Dreams' WHEN 'autopilot' THEN 'Autopilot' ELSE 'Mama'
    END
FROM chosen c
WHERE f.id = c.id AND f.standard_kind IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM chat_folders existing
    WHERE existing.user_id = c.user_id AND existing.standard_kind = c.kind
  );
--> statement-breakpoint
DO $migration$
DECLARE
  candidate record;
  destination uuid;
  processed integer;
  last_id uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
  LOOP
    processed := 0;
    FOR candidate IN
      SELECT f.id AS folder_id, f.user_id, t.id AS thread_id
      FROM chat_folders f
      JOIN chat_threads t ON t.folder_id = f.id AND t.user_id = f.user_id
      WHERE f.id > last_id
        AND f.root_folder_id = 'cron' AND t.root_folder_id = f.root_folder_id
        AND f.user_id IS NOT NULL AND f.lead_id IS NULL
        AND f.parent_id IS NULL AND f.icon = 'bot' AND f.color IS NULL
        AND f.standard_kind IS NULL
        AND f.instructions IS NULL AND NOT f.pinned AND f.sort_order = 0
        AND f.roles_view IS NULL AND f.roles_manage IS NULL AND f.roles_create_thread IS NULL
        AND f.roles_post IS NULL AND f.roles_moderate IS NULL AND f.roles_admin IS NULL
        AND f.created_at = t.created_at
        AND (f.updated_at = f.created_at OR f.updated_at = t.updated_at)
        AND t.origin_instance_id IS NULL AND t.legacy_run_folder_id IS NULL
        AND f.name = t.title AND NOT t.title_set_by_user
        AND (
          t.parent_thread_id IS NOT NULL OR EXISTS (
            SELECT 1 FROM ai_run_names n WHERE n.thread_id = t.id AND n.owner_id = f.user_id
          )
        )
        AND NOT EXISTS (SELECT 1 FROM chat_folders child WHERE child.parent_id = f.id)
        AND NOT EXISTS (SELECT 1 FROM chat_threads other WHERE other.folder_id = f.id AND other.id <> t.id)
      ORDER BY f.id
      LIMIT 100
      FOR UPDATE OF f, t
    LOOP
      processed := processed + 1;
      last_id := candidate.folder_id;
      IF EXISTS (SELECT 1 FROM chat_folders WHERE parent_id = candidate.folder_id)
        OR EXISTS (
          SELECT 1 FROM chat_threads WHERE folder_id = candidate.folder_id AND id <> candidate.thread_id
        ) THEN
        CONTINUE;
      END IF;

      PERFORM pg_advisory_xact_lock(hashtextextended('standard-folder:' || candidate.user_id || ':subagents', 0));
      SELECT id INTO destination FROM chat_folders
        WHERE user_id = candidate.user_id AND standard_kind = 'subagents' AND root_folder_id = 'cron'
        LIMIT 1;
      IF destination IS NULL THEN
        INSERT INTO chat_folders (user_id, root_folder_id, name, icon, pinned, standard_kind, use_standard_name)
          VALUES (candidate.user_id, 'cron', 'Subagents', 'bot', true, 'subagents', true)
          RETURNING id INTO destination;
      END IF;

      UPDATE chat_threads SET folder_id = destination, legacy_run_folder_id = candidate.folder_id,
        placement_updated_at = clock_timestamp()
        WHERE id = candidate.thread_id;
      DELETE FROM chat_folders WHERE id = candidate.folder_id
        AND NOT EXISTS (SELECT 1 FROM chat_threads WHERE folder_id = candidate.folder_id)
        AND NOT EXISTS (SELECT 1 FROM chat_folders WHERE parent_id = candidate.folder_id);
    END LOOP;
    EXIT WHEN processed < 100;
  END LOOP;
END
$migration$;

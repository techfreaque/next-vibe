-- The favorite tool editor listed only the pinned tools (the help endpoint's
-- web default filter) and saved them as the allow list when a user turned on
-- an override, so the AI lost every unpinned tool (prod 12-16 and 12-18:
-- fetch-url denied as not_in_whitelist). Favorites whose allow list equals
-- their pin list and a role's default AI pins (src/generated/endpoints/meta/
-- default-pins.ts as of this migration), with no confirmation flags, carry
-- nothing the user chose: return them to inherited defaults.
WITH lists AS (
  SELECT
    favorite.id,
    ARRAY(SELECT entry->>'toolId' FROM jsonb_array_elements(favorite.active_tools) AS entry) AS allowed,
    ARRAY(SELECT entry->>'toolId' FROM jsonb_array_elements(favorite.visible_tools) AS entry) AS pinned
  FROM chat_favorites AS favorite
  WHERE jsonb_typeof(favorite.active_tools) = 'array'
    AND jsonb_typeof(favorite.visible_tools) = 'array'
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_array_elements(favorite.active_tools || favorite.visible_tools) AS entry
      WHERE entry->>'requiresConfirmation' = 'true'
    )
),
default_pins(pins) AS (
  VALUES
    (ARRAY['ai-run', 'thread-media-list', 'cortex-delete', 'cortex-edit', 'cortex-list', 'cortex-mkdir', 'cortex-move', 'cortex-read', 'cortex-search', 'cortex-tree', 'cortex-write', 'run_code', 'web-search', 'execute-tool', 'tool-help']::text[]),
    (ARRAY['ai-run', 'thread-media-list', 'coding-agent', 'cortex-delete', 'cortex-edit', 'cortex-exec', 'cortex-list', 'cortex-mkdir', 'cortex-move', 'cortex-read', 'cortex-search', 'cortex-terminals', 'cortex-tree', 'cortex-write', 'run_code', 'web-search', 'execute-tool', 'tool-help']::text[]),
    (ARRAY['ai-run', 'thread-media-list', 'web-search', 'execute-tool', 'tool-help']::text[])
)
UPDATE chat_favorites AS favorite
SET active_tools = NULL, visible_tools = NULL, updated_at = now()
FROM lists
WHERE favorite.id = lists.id
  AND lists.allowed @> lists.pinned
  AND lists.allowed <@ lists.pinned
  AND EXISTS (
    SELECT 1 FROM default_pins
    WHERE lists.allowed @> default_pins.pins AND lists.allowed <@ default_pins.pins
  );

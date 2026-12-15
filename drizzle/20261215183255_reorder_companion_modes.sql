-- Reset the built-in companions' saved order once. Process whole accounts in
-- bounded batches and reuse each companion's existing slots where possible.
DO $$
DECLARE
  last_user uuid;
  batch_users uuid[];
  default_order CONSTANT text[] :=
    ARRAY['cheap', 'uncensored', 'hacker-cheap', 'hacker', 'brilliant', 'oracle', 'elon-tusk', 'vision'];
BEGIN
  LOOP
    SELECT ARRAY(
      SELECT user_id
      FROM chat_favorites
      WHERE character_id IN ('thea', 'hermes')
        AND user_id >= COALESCE(last_user, '00000000-0000-0000-0000-000000000000'::uuid)
        AND user_id IS DISTINCT FROM last_user
      GROUP BY user_id
      ORDER BY user_id
      LIMIT 1000
    ) INTO batch_users;
    EXIT WHEN cardinality(batch_users) = 0;
    last_user := batch_users[cardinality(batch_users)];

    WITH companion_rows AS (
      SELECT id, user_id, character_id, position, slug, custom_variant_name, model_selection,
        COALESCE(variant_id, 'cheap') AS variant,
        character_id || COALESCE('-' || variant_id, '') AS base_slug
      FROM chat_favorites
      WHERE user_id = ANY(batch_users) AND character_id IN ('thea', 'hermes')
    ), stock_candidates AS (
      SELECT *,
        CASE WHEN custom_variant_name IS NULL AND (
          slug = base_slug OR (
            model_selection IS NULL
            AND starts_with(slug, base_slug || '-')
            AND substr(slug, length(base_slug) + 2) ~ '^[0-9]+$'
          )
        ) THEN array_position(default_order, variant) END AS stock_rank
      FROM companion_rows
    ), stock_copies AS (
      -- A second favorite for the same variant is a custom mode.
      SELECT *, row_number() OVER (
        PARTITION BY user_id, character_id, variant
        ORDER BY stock_rank NULLS LAST, (slug = base_slug) DESC, position, id
      ) AS copy_number
      FROM stock_candidates
    ), ranked AS (
      SELECT id, user_id, character_id, position,
        row_number() OVER (companion ORDER BY position, id) AS old_order,
        count(*) OVER (companion) AS slot_count,
        row_number() OVER (
          companion ORDER BY
          CASE WHEN copy_number = 1 THEN stock_rank END NULLS LAST, position, id
        ) AS new_order
      FROM stock_copies
      WINDOW companion AS (PARTITION BY user_id, character_id)
    ), slots AS (
      SELECT user_id, character_id, old_order,
        -- Keep positions strictly increasing even if concurrent creates tied.
        max(least(position::bigint, 2147483647 - (slot_count - old_order)) - old_order)
          OVER (PARTITION BY user_id, character_id ORDER BY old_order)
          + old_order AS position
      FROM ranked
    )
    UPDATE chat_favorites AS favorite
    SET position = slots.position::integer, updated_at = now()
    FROM ranked
    JOIN slots ON slots.user_id = ranked.user_id
      AND slots.character_id = ranked.character_id
      AND slots.old_order = ranked.new_order
    WHERE favorite.id = ranked.id
      AND favorite.position IS DISTINCT FROM slots.position;
  END LOOP;
END $$;

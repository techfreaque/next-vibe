-- Add the cheaper Hacker mode ("hacker-cheap") directly above the stock Hacker
-- favorite of the built-in companions. A stock Hacker keeps its default name,
-- its default slug (or a numeric copy of it) and the default model. Renamed or
-- re-modelled Hacker favorites get nothing; their rows only move down one slot
-- when a new mode lands above them. Companions that already hold a hacker-cheap
-- favorite are skipped, so a rerun changes nothing. Accounts are processed in
-- bounded batches.
DO $$
DECLARE
  last_user uuid;
  batch_users uuid[];
BEGIN
  LOOP
    SELECT ARRAY(
      SELECT user_id
      FROM chat_favorites
      WHERE character_id IN ('thea', 'hermes')
        AND variant_id = 'hacker'
        AND (last_user IS NULL OR user_id > last_user)
      GROUP BY user_id
      ORDER BY user_id
      LIMIT 1000
    ) INTO batch_users;
    EXIT WHEN cardinality(batch_users) = 0;
    last_user := batch_users[cardinality(batch_users)];

    WITH targets AS (
      -- One insert per companion, above its first stock Hacker.
      SELECT DISTINCT ON (hacker.user_id, hacker.character_id)
        hacker.user_id, hacker.character_id, hacker.position, hacker.variants_mode
      FROM chat_favorites AS hacker
      WHERE hacker.user_id = ANY(batch_users)
        AND hacker.character_id IN ('thea', 'hermes')
        AND hacker.variant_id = 'hacker'
        AND hacker.custom_variant_name IS NULL
        AND (
          hacker.model_selection IS NULL
          OR (
            hacker.model_selection->>'selectionType' = 'enums.selectionType.manual'
            AND hacker.model_selection->>'manualModelId' = 'glm-5.3-uncensored'
          )
        )
        AND (
          hacker.slug = hacker.character_id || '-hacker'
          OR hacker.slug ~ ('^' || hacker.character_id || '-hacker-[0-9]+$')
        )
        AND NOT EXISTS (
          SELECT 1 FROM chat_favorites AS cheap
          WHERE cheap.user_id = hacker.user_id
            AND cheap.character_id = hacker.character_id
            AND cheap.variant_id = 'hacker-cheap'
        )
      ORDER BY hacker.user_id, hacker.character_id, hacker.position, hacker.id
    ), ranked AS (
      -- Inserts placed earlier in the same account push later ones down.
      SELECT *, row_number() OVER (
        PARTITION BY user_id ORDER BY position, character_id
      ) - 1 AS earlier_inserts
      FROM targets
    ), shifts AS (
      SELECT favorite.id, count(*) AS shift
      FROM chat_favorites AS favorite
      JOIN ranked ON ranked.user_id = favorite.user_id
        AND ranked.position <= favorite.position
      GROUP BY favorite.id
    ), shifted AS (
      UPDATE chat_favorites AS favorite
      SET position = favorite.position + shifts.shift, updated_at = now()
      FROM shifts
      WHERE favorite.id = shifts.id
    )
    INSERT INTO chat_favorites
      (user_id, character_id, variant_id, variants_mode, position, slug)
    SELECT ranked.user_id, ranked.character_id, 'hacker-cheap',
      ranked.variants_mode, ranked.position + ranked.earlier_inserts,
      COALESCE(
        (
          SELECT candidate
          FROM (
            SELECT ranked.character_id || '-hacker-cheap' AS candidate, 1 AS n
            UNION ALL
            SELECT ranked.character_id || '-hacker-cheap-' || n, n
            FROM generate_series(2, 1000) AS n
          ) AS options
          WHERE NOT EXISTS (
            SELECT 1 FROM chat_favorites AS taken
            WHERE taken.user_id = ranked.user_id AND taken.slug = options.candidate
          )
          ORDER BY options.n
          LIMIT 1
        ),
        ranked.character_id || '-hacker-cheap-' || gen_random_uuid()
      )
    FROM ranked;
  END LOOP;
END $$;

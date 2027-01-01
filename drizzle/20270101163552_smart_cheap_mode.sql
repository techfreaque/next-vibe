-- Put the new first mode ("smart-cheap") of the built-in companions in front of
-- every saved companion set, also of accounts that keep only some modes. Nothing
-- is deleted and no saved row changes except its position. A companion that
-- already holds the mode is skipped, so a rerun changes nothing.
-- An account moves to the new mode only when its row was added in this run, its
-- active favorite is the untouched old first mode, and none of its chats names
-- another skill or model. Chats are not touched: they keep the model of their
-- last answer. Each batch commits, so nobody waits for the accounts of another.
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
        AND (last_user IS NULL OR user_id > last_user)
      GROUP BY user_id
      ORDER BY user_id
      LIMIT 200
    ) INTO batch_users;
    EXIT WHEN cardinality(batch_users) = 0;
    last_user := batch_users[cardinality(batch_users)];
    -- All rows at once: taken one by one they could deadlock with a person who
    -- reorders favorites at the same moment.
    PERFORM 1 FROM chat_favorites WHERE user_id = ANY(batch_users) FOR UPDATE;

    WITH targets AS (
      -- One insert per companion, above its first saved row.
      SELECT user_id, character_id, min(position) AS position,
        CASE WHEN bool_or(variants_mode = 'enums.variantsMode.all')
          THEN 'enums.variantsMode.all' ELSE 'enums.variantsMode.some'
        END AS variants_mode
      FROM chat_favorites
      WHERE user_id = ANY(batch_users)
        AND character_id IN ('thea', 'hermes')
      GROUP BY user_id, character_id
      HAVING NOT bool_or(variant_id IS NOT DISTINCT FROM 'smart-cheap')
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
    ), inserted AS (
      INSERT INTO chat_favorites
        (user_id, character_id, variant_id, variants_mode, position, slug)
      SELECT ranked.user_id, ranked.character_id, 'smart-cheap',
        ranked.variants_mode, ranked.position + ranked.earlier_inserts,
        COALESCE(
          (
            SELECT candidate
            FROM (
              SELECT ranked.character_id || '-smart-cheap' AS candidate, 1 AS n
              UNION ALL
              SELECT ranked.character_id || '-smart-cheap-' || n, n
              FROM generate_series(2, 1000) AS n
            ) AS options
            WHERE NOT EXISTS (
              SELECT 1 FROM chat_favorites AS taken
              WHERE taken.user_id = ranked.user_id AND taken.slug = options.candidate
            )
            ORDER BY options.n
            LIMIT 1
          ),
          ranked.character_id || '-smart-cheap-' || gen_random_uuid()
        )
      FROM ranked
      RETURNING user_id, character_id, slug
    )
    UPDATE chat_settings AS account
    SET active_favorite_id = to_jsonb(inserted.slug),
      selected_character = CASE
        WHEN account.selected_character #>> '{}' = inserted.character_id || '__cheap'
          THEN to_jsonb(inserted.character_id || '__smart-cheap')
        ELSE account.selected_character
      END,
      selected_model = CASE
        WHEN account.selected_model #>> '{}' = 'kimi-k3' THEN '"deepseek-v4.1-flash-1214"'::jsonb
        ELSE account.selected_model
      END,
      updated_at = now()
    FROM inserted
    JOIN chat_favorites AS old
      ON old.user_id = inserted.user_id
      AND old.character_id = inserted.character_id
      AND old.variant_id = 'cheap'
    WHERE account.user_id = inserted.user_id
      AND account.active_favorite_id #>> '{}' IN
        (old.slug, old.id::text, old.character_id || '__cheap')
      AND COALESCE(account.selected_character #>> '{}', old.character_id) IN
        (old.character_id, old.character_id || '__cheap')
      AND COALESCE(account.selected_model #>> '{}', 'kimi-k3') = 'kimi-k3'
      -- Any own setting on the row makes it the person's choice.
      AND num_nonnulls(
        old.custom_variant_name, old.custom_icon, old.color,
        old.model_selection, old.voice_model_selection, old.stt_model_selection,
        old.image_vision_model_selection, old.video_vision_model_selection,
        -- Creating a favorite stored this default of the mode in nearly every row.
        NULLIF(old.audio_vision_model_selection, '{"selectionType": "enums.selectionType.filters", "sortBy": "sort.price", "sortDirection": "modelSelection.sortDirection.asc"}'::jsonb),
        old.image_gen_model_selection,
        old.music_gen_model_selection, old.video_gen_model_selection,
        old.compact_trigger, old.memory_limit, old.active_tools,
        old.visible_tools, old.denied_tools, old.prompt_append,
        old.sub_agent_favorite_id, old.native_options
      ) = 0
      AND old.memory_enabled
      AND NOT EXISTS (
        SELECT 1 FROM chat_threads AS chat
        WHERE chat.user_id = account.user_id
          AND chat.root_folder_id <> 'cron'
          AND (
            COALESCE(chat.default_model, 'kimi-k3') <> 'kimi-k3'
            OR COALESCE(chat.default_tone, old.character_id) NOT IN
              (old.character_id, old.character_id || '__cheap')
          )
      );
    COMMIT;
  END LOOP;
END $$;

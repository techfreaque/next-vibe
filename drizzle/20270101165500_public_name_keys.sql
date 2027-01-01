-- Of the accounts that share a name one holds it: who was visible under it in
-- public, then the oldest. The others keep their name with an empty key until
-- they are settled. The expression is the one of publicNameKey() in
-- identity/user/public-name.ts. Each batch commits, and a rerun skips every key
-- that somebody holds.
DO $$
DECLARE
  filled integer;
BEGIN
  CREATE TEMP TABLE "public_name_holder" AS
  WITH "visible" AS (
    SELECT "user_id"::text AS "id" FROM "chat_threads" WHERE "root_folder_id" = 'public' AND "user_id" IS NOT NULL
    UNION
    SELECT "m"."author_id" FROM "chat_messages" "m" JOIN "chat_threads" "t" ON "t"."id" = "m"."thread_id"
      WHERE "t"."root_folder_id" = 'public' AND "m"."author_id" IS NOT NULL
    UNION
    SELECT "created_by"::text FROM "thread_share_links"
    UNION
    SELECT "user_id"::text FROM "custom_skills" WHERE "ownership_type" = 'enums.ownershipType.public' AND "user_id" IS NOT NULL
    UNION
    SELECT "id"::text FROM "users" WHERE "creator_slug" IS NOT NULL
  ), "named" AS (
    SELECT "id", "created_at", "public_name",
      lower(btrim(regexp_replace(regexp_replace(normalize("public_name"::text, NFKC), '[\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '\s+', ' ', 'g'))) AS "key"
    FROM "users" WHERE "public_name_key" IS NULL
  )
  SELECT DISTINCT ON ("n"."key") "n"."id", "n"."key", "n"."public_name"
  FROM "named" "n" LEFT JOIN "visible" "v" ON "v"."id" = "n"."id"::text
  WHERE "n"."key" <> ''
    AND NOT EXISTS (SELECT 1 FROM "users" "held" WHERE "held"."public_name_key" = "n"."key")
  ORDER BY "n"."key", ("v"."id" IS NULL), "n"."created_at", "n"."id";
  COMMIT;
  LOOP
    WITH "batch" AS (
      DELETE FROM "public_name_holder" WHERE "id" IN (SELECT "id" FROM "public_name_holder" LIMIT 500)
      RETURNING "id", "key", "public_name"
    ), "done" AS (
      UPDATE "users" "u" SET "public_name_key" = "b"."key" FROM "batch" "b"
      WHERE "b"."id" = "u"."id" AND "u"."public_name" = "b"."public_name" AND "u"."public_name_key" IS NULL
    )
    SELECT count(*) INTO filled FROM "batch";
    COMMIT;
    EXIT WHEN filled = 0;
  END LOOP;
  DROP TABLE "public_name_holder";
END $$;

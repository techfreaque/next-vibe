-- Public names are unique from here on. The version before knows nothing of the
-- column: it leaves it empty and keeps working. Of the accounts that share a
-- name today one holds it (who was visible under it in public, then the
-- oldest). The others keep their name with an empty key until they are settled.
-- The expression is the one of publicNameKey() in identity/user/public-name.ts.
ALTER TABLE "users" ADD COLUMN "public_name_key" text;--> statement-breakpoint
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
  SELECT "id", "created_at",
    lower(btrim(regexp_replace(regexp_replace(normalize("public_name"::text, NFKC), '[\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '\s+', ' ', 'g'))) AS "key"
  FROM "users"
), "holder" AS (
  SELECT DISTINCT ON ("n"."key") "n"."id", "n"."key"
  FROM "named" "n" LEFT JOIN "visible" "v" ON "v"."id" = "n"."id"::text
  WHERE "n"."key" <> ''
  ORDER BY "n"."key", ("v"."id" IS NULL), "n"."created_at", "n"."id"
)
UPDATE "users" "u" SET "public_name_key" = "h"."key" FROM "holder" "h" WHERE "h"."id" = "u"."id";--> statement-breakpoint
CREATE UNIQUE INDEX CONCURRENTLY "users_public_name_key_unique" ON "users" USING btree ("public_name_key");

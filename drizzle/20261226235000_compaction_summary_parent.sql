-- A mid-turn summary written before the rest of its parallel tool batch hung
-- off an earlier tool row. The later tools became a side branch, so the chat
-- showed a branch switch in the middle of the answer and left them out.
-- Only the summary's parent moves, to the last row of its batch. Taken only
-- when the side branch is one straight line of tool rows of the same sequence,
-- written before the summary; real branches stay as they are.
--
-- Rows are narrowed by the message tree first: reading the metadata of every
-- message takes most of a minute on a large database.
WITH RECURSIVE "beside_tools" AS MATERIALIZED (
  SELECT DISTINCT m."id"
  FROM "chat_messages" p
  JOIN "chat_messages" m ON m."parent_id" = p."id" AND m."thread_id" = p."thread_id" AND m."role" <> 'tool'
  JOIN "chat_messages" s ON s."parent_id" = p."id" AND s."thread_id" = p."thread_id" AND s."role" = 'tool'
  WHERE p."role" = 'tool'
), "summary" AS MATERIALIZED (
  SELECT m."id", m."parent_id", m."thread_id", m."created_at", p."sequence_id"
  FROM "beside_tools" b
  -- OFFSET 0 keeps this a lookup by id, whatever the planner estimates
  JOIN LATERAL (SELECT * FROM "chat_messages" WHERE "id" = b."id" OFFSET 0) m ON true
  JOIN "chat_messages" p ON p."id" = m."parent_id"
  WHERE m."metadata" @> '{"isCompacting": true, "compactedMessageCount": 0}'::jsonb
    AND m."metadata"->>'compactingFailed' IS DISTINCT FROM 'true'
    AND m."metadata"->>'isStreaming' IS DISTINCT FROM 'true'
), "side" AS (
  SELECT c."id" AS "summary_id", s."id", s."role", s."sequence_id", s."created_at", 1 AS "depth"
  FROM "summary" c
  JOIN "chat_messages" s ON s."parent_id" = c."parent_id" AND s."thread_id" = c."thread_id" AND s."id" <> c."id"
  UNION ALL
  SELECT side."summary_id", s."id", s."role", s."sequence_id", s."created_at", side."depth" + 1
  FROM "side"
  JOIN "chat_messages" s ON s."parent_id" = side."id"
  WHERE side."depth" < 200
), "plan" AS (
  SELECT c."id", c."parent_id" AS "old_parent",
    (array_agg(side."id" ORDER BY side."depth" DESC))[1] AS "new_parent"
  FROM "summary" c
  JOIN "side" ON side."summary_id" = c."id"
  GROUP BY c."id", c."parent_id", c."created_at", c."sequence_id"
  HAVING bool_and(side."role" = 'tool')
    AND bool_and(side."sequence_id" IS NOT DISTINCT FROM c."sequence_id")
    AND count(*) = count(DISTINCT side."depth")
    AND max(side."created_at") <= c."created_at"
    AND max(side."depth") < 200
)
UPDATE "chat_messages" m
SET "parent_id" = "plan"."new_parent"
FROM "plan"
WHERE m."id" = "plan"."id" AND m."parent_id" = "plan"."old_parent";

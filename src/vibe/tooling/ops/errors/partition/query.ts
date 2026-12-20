// Match the ordered CASE in the zero-pass partition query.
export const partitionCountsQuery = String.raw`
WITH classified AS (
  SELECT last_seen, case when error_logs.message ilike '[Proxy]%' or error_logs.message ~* '(\mha\M|host-evidence|edge|caddy|drain|renderer|stall|steal|docker|container|readiness|pgbouncer|replica|redis|minio|backup|supervisor|deploy|postgres)' then 'infra'
  when error_logs.message ilike '[client]%' or error_logs.message ~* '(websocket|\mws\M|realtime|browser|hydrat)' then 'client'
  when error_logs.message ~* '(provider|openrouter|nano-?gpt|venice|openuncensored|modelslab|uncensored[-. ]?ai|aiml ?api|ai/ml|gab ?ai|freedomgpt|compute-?cheap|replicate|fal-?ai|elevenlabs|deepgram|eden|openai|anthropic|gemini|kagi|scrappey|fetch url|whop|stripe|nowpayments|credit|billing|payment|\mmodel|\mstream|inference|ai-run|\mtool)' then 'ai'
  else 'rest' end AS partition
  FROM error_logs
  WHERE NOT resolved
), counts AS (
  SELECT partition, count(1) AS open,
    count(1) FILTER (
      WHERE last_seen > (now() AT TIME ZONE 'UTC') - interval '1 hour'
    ) AS recent
  FROM classified
  GROUP BY partition
)
SELECT jsonb_pretty(jsonb_build_object(
  'partitions',
  jsonb_object_agg(names.partition, jsonb_build_object(
    'open', coalesce(counts.open, 0), 'recent', coalesce(counts.recent, 0)
  ))
)) AS report
FROM (VALUES ('infra'), ('ai'), ('client'), ('rest')) AS names(partition)
LEFT JOIN counts USING (partition)`;

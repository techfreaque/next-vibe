-- December 2026 UTC model charge backfill. Run after the wallet-shortfall
-- settlement change is deployed. Default is a preview; pass -v apply=true
-- only after reviewing the candidates. No wallet balances or debits change.
\set ON_ERROR_STOP on
\if :{?apply}
\else
  \set apply false
\endif

BEGIN;
SET LOCAL statement_timeout = '30s';
SET LOCAL lock_timeout = '3s';
SET LOCAL TIME ZONE 'UTC';

CREATE TEMP TABLE wallet_shortfall_candidates ON COMMIT DROP AS
WITH debits AS MATERIALIZED (
  SELECT
    id, message_id, model_id, created_at, -amount AS booked,
    metadata->>'apiProvider' AS provider,
    metadata->>'billingBasis' AS billing_basis,
    (metadata->>'cost')::numeric AS requested,
    COALESCE((metadata->>'upstreamCostUsd')::numeric, 0)
      + COALESCE((metadata->>'fallbackCostUsd')::numeric, 0) AS supplier_usd,
    metadata ? 'uncollectedCredits' AS already_audited,
    ARRAY(SELECT job FROM jsonb_array_elements_text(
      CASE WHEN jsonb_typeof(metadata->'providerJobIds') = 'array'
        THEN metadata->'providerJobIds' ELSE '[]'::jsonb END
    ) AS job UNION SELECT provider_job_id WHERE provider_job_id IS NOT NULL) AS jobs
  FROM credit_transactions
  WHERE type = 'enums.transactionType.usage'
    AND created_at >= TIMESTAMP '2026-12-01'
    -- From December 21 the price ramp can make a fully covered free debit
    -- smaller than the listed price. The old rows do not stamp the ratio.
    AND created_at < TIMESTAMP '2026-12-21'
    AND model_id IS NOT NULL
    AND feature IS NULL
    AND message_id IS NOT NULL
    AND amount < 0
    AND jsonb_typeof(metadata->'cost') = 'number'
),
charges AS (
  SELECT
    message_id AS charge_id, MIN(created_at) AS booked_at, MAX(model_id) AS model_id,
    MAX(provider) AS provider, MAX(billing_basis) AS billing_basis,
    MAX(requested) AS requested, SUM(booked) AS booked,
    MAX(requested) - SUM(booked) AS uncollected,
    SUM(supplier_usd) AS supplier_usd, ARRAY_AGG(id) AS debit_ids
  FROM debits
  GROUP BY message_id
  HAVING MAX(requested) - SUM(booked) > 0.000001
    AND MIN(requested) = MAX(requested)
    AND COUNT(DISTINCT model_id) = 1
    AND COUNT(DISTINCT provider) = 1
    AND NOT BOOL_OR(already_audited)
),
already_absorbed AS (
  SELECT DISTINCT d.message_id
  FROM charges c
  JOIN debits d ON d.message_id = c.charge_id
  JOIN provider_generation_attempts p
    ON p.generation_id = ANY(d.jobs) AND p.api_provider = c.provider
  WHERE p.ledgered = false AND p.provider_cost_usd > 0
)
SELECT c.*, c.supplier_usd * c.uncollected / c.requested AS absorbed_usd,
  a.message_id IS NOT NULL AS overlaps_absorbed_attempt
FROM charges c
LEFT JOIN already_absorbed a ON a.message_id = c.charge_id;

SELECT provider, COUNT(*) AS charges, SUM(uncollected) AS uncollected_credits,
  ROUND(SUM(absorbed_usd), 6) AS absorbed_usd,
  COUNT(*) FILTER (WHERE overlaps_absorbed_attempt) AS overlaps_absorbed_attempt
FROM wallet_shortfall_candidates
GROUP BY GROUPING SETS ((provider), ())
ORDER BY provider;

SELECT charge_id, booked_at, provider, model_id, requested, booked, uncollected,
  ROUND(absorbed_usd, 6) AS absorbed_usd, overlaps_absorbed_attempt
FROM wallet_shortfall_candidates
ORDER BY booked_at, charge_id;

\if :apply
  WITH inserted AS (
    INSERT INTO provider_generation_attempts (
      id, message_id, api_provider, model_id, provider_cost_usd, cost_source,
      lookup_state, ledgered, absorption_reason, started_at, ended_at,
      next_lookup_at, settled_at
    )
    SELECT charge_id, charge_id, provider, model_id, absorbed_usd,
      CASE WHEN billing_basis = 'upstream_cost' THEN 'provider-reported' ELSE 'estimate' END,
      'settled', false, 'wallet-shortfall', booked_at, booked_at,
      CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
    FROM wallet_shortfall_candidates
    WHERE absorbed_usd > 0 AND NOT overlaps_absorbed_attempt
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  )
  UPDATE credit_transactions t
  SET metadata = t.metadata || jsonb_build_object(
    'uncollectedCredits', c.uncollected,
    'absorbedCostUsd', c.absorbed_usd * (-t.amount / c.booked)
  )
  FROM wallet_shortfall_candidates c
  WHERE t.id = ANY(c.debit_ids)
    AND NOT (t.metadata ? 'uncollectedCredits')
    AND (
      c.provider = 'gab-ai' AND c.absorbed_usd = 0
      OR c.charge_id IN (SELECT id FROM inserted)
    );
  COMMIT;
\else
  ROLLBACK;
\endif

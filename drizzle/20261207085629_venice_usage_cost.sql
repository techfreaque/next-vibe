-- Venice ledger rows include catalog estimates in upstreamCostUsd, with the
-- estimated portion retained separately. Preserve the existing total.
UPDATE credit_transactions
SET metadata = metadata || jsonb_build_object(
  'upstreamCostUsd', COALESCE((metadata->>'upstreamCostUsd')::numeric, 0)
    + (metadata->>'fallbackCostUsd')::numeric,
  'fallbackCostUsd', 0,
  'estimatedUpstreamCostUsd', (metadata->>'fallbackCostUsd')::numeric
)
WHERE type = 'enums.transactionType.usage'
  AND amount < 0
  AND metadata->>'apiProvider' = 'venice-ai'
  AND COALESCE(metadata->>'signupCarryover', '') <> 'true'
  AND metadata->>'estimatedUpstreamCostUsd' IS NULL
  AND (metadata->>'fallbackCostUsd')::numeric > 0;
--> statement-breakpoint
-- The legacy image catalog charged one fixed tariff per image for these
-- routes. The two retail prices per tariff come from the old and new markup
-- plus media rounding. The raw tariffs are from image-generation/models.ts.
-- Recover only debits whose split rows add up to the exact full retail charge.
WITH tariffs(model_id, retail_credits, catalog_usd) AS (
  VALUES
    ('chroma', 1.3, 0.01),
    ('chroma', 1.7, 0.01),
    ('lustify-v8', 1.3, 0.01),
    ('lustify-v8', 1.7, 0.01),
    ('qwen-edit', 5.2, 0.04),
    ('qwen-edit', 6.5, 0.04),
    ('firered-image-edit', 5.2, 0.04),
    ('firered-image-edit', 6.5, 0.04)
),
uncosted AS (
  SELECT t.id, t.model_id, t.metadata->>'messageId' AS charge_id,
    p.retail_credits, p.catalog_usd, -t.amount AS credits
  FROM credit_transactions t
  JOIN tariffs p ON p.model_id = t.model_id
    AND t.metadata->'cost' = to_jsonb(p.retail_credits)
  WHERE t.type = 'enums.transactionType.usage'
    AND t.amount < 0
    AND t.feature = 'generate_image'
    AND t.metadata->>'apiProvider' = 'venice-ai'
    AND COALESCE(t.metadata->>'signupCarryover', '') <> 'true'
    AND t.metadata->>'messageId' IS NOT NULL
    AND t.metadata->>'upstreamCostUsd' IS NULL
    AND t.metadata->>'fallbackCostUsd' IS NULL
),
complete_charges AS (
  SELECT model_id, charge_id, retail_credits
  FROM uncosted
  GROUP BY model_id, charge_id, retail_credits
  HAVING sum(credits) = retail_credits
)
UPDATE credit_transactions t
SET metadata = t.metadata || jsonb_build_object(
  'upstreamCostUsd', u.catalog_usd * (u.credits / u.retail_credits),
  'fallbackCostUsd', 0,
  'estimatedUpstreamCostUsd', u.catalog_usd * (u.credits / u.retail_credits),
  'billingBasis', 'token_price'
)
FROM uncosted u
JOIN complete_charges c USING (model_id, charge_id, retail_credits)
WHERE t.id = u.id;

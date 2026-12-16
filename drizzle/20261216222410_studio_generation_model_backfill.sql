-- Prefer the model on the settled debit for the same owner and provider job.
-- The partial provider_job_id index limits each lookup to that job's debits.
-- Skip ambiguous jobs. A debit can be split between wallets.
WITH candidates AS (
  SELECT generation.id, debit.model
  FROM studio_generations AS generation
  CROSS JOIN LATERAL (
    SELECT min(attribution.model) AS model
    FROM (
      SELECT coalesce(nullif(transaction.model_id, ''), nullif(transaction.metadata->>'modelId', '')) AS model
      FROM credit_transactions AS transaction
      JOIN credit_wallets AS wallet ON wallet.id = transaction.wallet_id
      WHERE transaction.provider_job_id = generation.provider_job_id
        AND transaction.amount < 0
        AND (
          (generation.user_id IS NOT NULL AND wallet.user_id = generation.user_id)
          OR (generation.lead_id IS NOT NULL AND wallet.lead_id = generation.lead_id)
        )
    ) AS attribution
    HAVING count(DISTINCT attribution.model) = 1
  ) AS debit
  WHERE generation.status = 'completed'
    AND generation.provider_job_id IS NOT NULL
    AND generation.model IS DISTINCT FROM debit.model
)
UPDATE studio_generations AS generation
SET model = candidates.model
FROM candidates
WHERE generation.id = candidates.id;
--> statement-breakpoint
-- Older rows without a model can carry an explicit choice in their settings.
UPDATE studio_generations
SET model = CASE kind
  WHEN 'speech' THEN settings->>'voiceId'
  WHEN 'transcribe' THEN settings->>'modelId'
  ELSE settings->>'model'
END
WHERE model = ''
  AND nullif(btrim(CASE kind
    WHEN 'speech' THEN CASE WHEN NOT settings ? 'customVoiceId' THEN settings->>'voiceId' END
    WHEN 'transcribe' THEN settings->>'modelId'
    ELSE settings->>'model'
  END), '') IS NOT NULL;
--> statement-breakpoint
WITH candidates AS (
  SELECT job.id, debit.model
  FROM v1_media_jobs AS job
  CROSS JOIN LATERAL (
    SELECT min(attribution.model) AS model
    FROM (
      SELECT coalesce(nullif(transaction.model_id, ''), nullif(transaction.metadata->>'modelId', '')) AS model
      FROM credit_transactions AS transaction
      JOIN credit_wallets AS wallet ON wallet.id = transaction.wallet_id
      WHERE transaction.provider_job_id = job.provider_job_id
        AND transaction.amount < 0
        AND wallet.user_id = job.user_id
    ) AS attribution
    HAVING count(DISTINCT attribution.model) = 1
  ) AS debit
  WHERE job.status = 'completed'
    AND job.provider_job_id IS NOT NULL
    AND job.model IS DISTINCT FROM debit.model
)
UPDATE v1_media_jobs AS job
SET model = candidates.model
FROM candidates
WHERE job.id = candidates.id;

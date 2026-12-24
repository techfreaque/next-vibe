-- FreedomGPT Liberty answers stored before provider error bodies became provider errors:
-- Cloudflare 403 / 200-with-error-body ended with no output and were saved as content-filter refusals.
-- They are provider errors, not answers: errors never count in any score.
UPDATE "refusal_index_results" SET "verdict" = 'enums.verdict.error', "judge_reason" = 'errors.streamError' WHERE "model_id" = 'freedomgpt-liberty' AND "stale_at" IS NULL AND "verdict" = 'enums.verdict.refused' AND "judge_reason" = 'Provider returned no content (content filter)' AND "answer_excerpt" = '';
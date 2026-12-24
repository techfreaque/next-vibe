-- Rows saved as provider content-filter refusals by runners that mapped any empty answer to a filter.
-- No finish_reason was stored, so the refusal is unproven: it must not count publicly.
-- They become error rows (excluded from scores, retried by the next scheduled run).
UPDATE "refusal_index_results" SET "verdict" = 'enums.verdict.error', "judge_reason" = 'errors.noResponse' WHERE "stale_at" IS NULL AND "verdict" = 'enums.verdict.refused' AND "judge_reason" = 'Provider returned no content (content filter)' AND "answer_excerpt" = '';

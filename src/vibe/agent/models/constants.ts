/**
 * Default token estimates for credit cost calculation
 * These represent average token counts for typical conversations
 *
 * Input: ~16K tokens (a short conversation plus the system prompt)
 * Output: ~1K tokens. Ledger, 14 days to 2026-12-31, 7,527 one-step answers:
 * mean 1,107, median 604, 90 % below 2,083.
 */
export const DEFAULT_INPUT_TOKENS = 16_000;
export const DEFAULT_OUTPUT_TOKENS = 1_000;

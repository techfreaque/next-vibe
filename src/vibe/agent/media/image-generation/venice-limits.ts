// Maximum prompt length of Venice's OpenAI-compatible image generation endpoint.
export const VENICE_GENERATION_PROMPT_LIMIT = 1500;

/**
 * Longest prompt of Venice's own /image/generate, whatever the model takes:
 * https://docs.venice.ai/api-reference/endpoint/image/generate (2027-01-02).
 */
export const VENICE_NATIVE_PROMPT_LIMIT = 7500;

/** Input image pixel limit of https://docs.venice.ai/api-reference/endpoint/image/edit. */
export const VENICE_EDIT_REFERENCE_MAX_PIXELS = 33_177_600;

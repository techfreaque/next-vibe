/**
 * Classify an image provider failure so the user can tell a refusal from an
 * outage. A refusal ("rejected by the safety system") means: rephrase or pick
 * a less filtered model. An outage (5xx, timeout, network, rate limit) means:
 * try again shortly or pick another provider. Both used to read "Image
 * generation failed".
 *
 * Text based on purpose: providers report moderation in the error message
 * (OpenAI/OpenRouter "safety system", Venice "content policy", ModelsLab
 * "NSFW"), and the remote (unbottled) provider only relays a message.
 */

export const ImageProviderFailureKind = {
  CONTENT_POLICY: "contentPolicy",
  OUTAGE: "outage",
  /**
   * The provider refused for lack of funds on OUR account with it (ModelsLab
   * "Insufficient credits. Please add more credits to continue.", code
   * insufficient_balance). Another route may serve; the user must never read
   * the vendor's "add more credits" as their own wallet.
   */
  PROVIDER_BALANCE: "providerBalance",
  OTHER: "other",
} as const;

export type ImageProviderFailureKindValue =
  (typeof ImageProviderFailureKind)[keyof typeof ImageProviderFailureKind];

const CONTENT_POLICY_PATTERNS: readonly RegExp[] = [
  /safety (system|filter|checker|policy|reasons?)/i,
  /\bimage_safety\b/i,
  /content[ _-]?(policy|filter|moderation|violation)/i,
  /usage[ _-]policy/i,
  /moderation/i,
  /\bnsfw\b/i,
  /inappropriate/i,
  /violat(e|es|ed|ion|ing)/i,
  /prohibited/i,
  /not allowed/i,
  /\bflagged\b/i,
  /\brefus(e|ed|al)\b/i,
  /sensitive (content|image|prompt)/i,
  /unsafe (content|prompt|image)/i,
  /responsible ai/i,
  // BytePlus Seedance/Seedream output filter (AI/ML API, 2026-12-06):
  // "the output video may be related to copyright restrictions".
  /may be related to copyright restrictions?/i,
  /green net check rejected (?:text|image) \(input\)/i,
  // ModelsLab Wan i2v (prod 12-15 IndNGDoXtAW_KujQ, code content_moderated):
  // "Green net check failed for input image".
  /green net check failed for input (?:text|image)/i,
  // ModelsLab Wan refusal (prod 12-10 gq_8dcvC): "please try using models
  // that support broader content capabilities, such as Qwen Image Edit".
  /models that support broader content/i,
  /input (?:text|image) ['"]content\[\d+\]['"] may contain (?:sensitive information|(?:a )?real person)\b/i,
];

// Our account with the vendor is out of funds (ModelsLab error docs: 402
// "Insufficient credits. Please add more credits to continue." and code
// insufficient_balance "the wallet cannot cover this request"; OpenRouter
// 402 "can only afford"). Only provider replies reach this classifier: a
// connected instance's own refusal is returned before it (UNBOTTLED).
const PROVIDER_BALANCE_PATTERNS: readonly RegExp[] = [
  /\binsufficient[ _](?:credits?|balance|funds)\b/i,
  /\bwallet cannot cover\b/i,
  /\bexhausted balance\b|\bbalance (?:is )?exhausted\b/i,
  /\bcan only afford\b/i,
  /\b(?:add|buy|purchase) more credits\b|\btop up your (?:account|balance|credits)\b|\brecharge your (?:account|wallet)\b/i,
];

const OUTAGE_PATTERNS: readonly RegExp[] = [
  /\bHTTP 5\d\d\b/i,
  /\b(error|status|code)[ :=]*5\d\d\b/i,
  /timed? ?out|timeout/i,
  /unavailable/i,
  /overloaded|capacity/i,
  /rate[ -]?limit|too many requests|\b429\b/i,
  /fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|network/i,
  /internal (server )?error/i,
  /bad gateway|gateway/i,
  /temporar(y|ily)|try again later/i,
  /no endpoints found for [\w.-]+\/[\w.-]+/i,
  /no (allowed )?providers? (are )?available/i,
  // ModelsLab job/submit failures on their side (prod 2026-12-14): "Request
  // failed, try new API call", "BlackForestLabs API request failed".
  /try new api call/i,
  /\bapi request failed\b/i,
  // AI/ML API Gemini edits: "The provider completed without returning any
  // image output (HTTP 500)" or "No images generated".
  /without returning any image output/i,
  /\bno images? generated\b/i,
];

/**
 * The route cannot serve right now (outage, or our account with the vendor
 * is out of funds): the model's next route may take the request.
 */
export function isRouteUnavailable(
  kind: ImageProviderFailureKindValue,
): boolean {
  return (
    kind === ImageProviderFailureKind.OUTAGE ||
    kind === ImageProviderFailureKind.PROVIDER_BALANCE
  );
}

export function isProviderModelUnderMaintenance(message: string): boolean {
  return /\bthe model is under maintenance\b/i.test(message);
}

export function isOpenRouterMetaPolicyRefusal(
  httpStatus: number,
  errorStatus: number,
  providerName: string | null | undefined,
  message: string,
): boolean {
  return (
    (errorStatus === 400 || errorStatus === 422) &&
    ((httpStatus >= 200 && httpStatus < 300) ||
      httpStatus === 400 ||
      httpStatus === 422) &&
    providerName === "Meta" &&
    /^the response was filtered due to the prompt triggering our content management policy\.?$/i.test(
      message.trim(),
    )
  );
}

export function classifyImageProviderError(
  message: string,
): ImageProviderFailureKindValue {
  if (isProviderModelUnderMaintenance(message)) {
    return ImageProviderFailureKind.OUTAGE;
  }
  if (PROVIDER_BALANCE_PATTERNS.some((pattern) => pattern.test(message))) {
    return ImageProviderFailureKind.PROVIDER_BALANCE;
  }
  if (CONTENT_POLICY_PATTERNS.some((pattern) => pattern.test(message))) {
    return ImageProviderFailureKind.CONTENT_POLICY;
  }
  if (OUTAGE_PATTERNS.some((pattern) => pattern.test(message))) {
    return ImageProviderFailureKind.OUTAGE;
  }
  return ImageProviderFailureKind.OTHER;
}

/** Explicit upstream decoder failures, independent of content policy. */
export function isUndecodableImageReference(message: string): boolean {
  return /\bimage file is truncated\b|\bprovided file is malformed or corrupted and could not be decoded\b|\berror processing images\[\d+\]/i.test(
    message,
  );
}

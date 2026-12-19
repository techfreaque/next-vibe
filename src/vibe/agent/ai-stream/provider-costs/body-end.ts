/**
 * How a provider body that we closed ended. The AI SDK stops reading once it
 * has the finish event, so a closed body with a finish_reason is a finished
 * answer ("body"); only a body closed before its finish is a real cancel
 * (user stop, superseded attempt, guard abort). Prod 2026-12-19: 498 NanoGPT
 * attempts a day read "cancelled" although 494 had finished and served the
 * user, which looked like billed duplicates.
 */
export function closedBodyEnd(
  finishReason: string | null | undefined,
): "body" | "cancelled" {
  return finishReason && finishReason !== "error" ? "body" : "cancelled";
}

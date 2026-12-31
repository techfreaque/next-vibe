import { calculateCreditCost } from "../../../../models/models";
import type { AudioVisionModelOption } from "../../../vision-models";

/**
 * Price a one-minute example with the serving route's catalog rates. Providers
 * return the actual usage only after listening, and longer descriptions cost
 * more. Unknown audio token counts use the Gemini rate as the estimate basis.
 */
export function estimateAudioDescriptionCredits(
  model: AudioVisionModelOption,
): number {
  // Xiaomi MiMo audio understanding: approximately 6.25 tokens per second.
  // https://mimo.mi.com/docs/quick-start/usage-guide/multimodal-understanding/audio-understanding
  // Gemini audio understanding: 32 tokens per second.
  // https://aistudio.google.com/docs/audio#technical-details
  const tokensPerSecond = model.providerModel.includes("mimo") ? 6.25 : 32;
  // Measured with thinking off, as the call runs: 20 to 60 seconds of speech
  // or music cost no more than 200 output tokens. The rest is headroom.
  const inputTokens = Math.ceil(tokensPerSecond * 60) + 322;
  const outputTokens = 300;
  return calculateCreditCost(model, inputTokens, outputTokens);
}

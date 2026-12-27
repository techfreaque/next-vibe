import type { generateText } from "ai";

import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import { AudioVisionModelId, VideoVisionModelId } from "../../vision-models";
import { conciseReasoningEffort } from "../reasoning-effort";

/** OpenRouter models that spend a media description on thinking. */
const DESCRIBES_WITHOUT_THINKING: Readonly<Record<string, string>> = {
  // 1,760 reasoning tokens delayed the receiving chat model (Dec 2026).
  [VideoVisionModelId.QWEN_3_8_FLASH]: "video/",
  // Prod Dec 24-26: MiMo Flash returned 22 audio descriptions with no text.
  // The sampled one spent 2,332 of its 2,333 output tokens on reasoning.
  // OpenRouter billed them and no customer was charged.
  [AudioVisionModelId.MIMO_V2_6_FLASH]: "audio/",
  [AudioVisionModelId.MIMO_V2_6_PRO]: "audio/",
};

/**
 * Call options of a media description: thinking off where it eats the answer,
 * at a low effort for images, which the user waits for before every answer.
 */
export function describeMediaOptions(
  model: Pick<
    ModelOptionBase,
    "id" | "apiProvider" | "providerModel" | "utilities"
  >,
  mediaType: string | undefined,
): Pick<Parameters<typeof generateText>[0], "providerOptions"> {
  const media = DESCRIBES_WITHOUT_THINKING[model.id];
  if (
    model.apiProvider === ApiProvider.OPENROUTER &&
    media !== undefined &&
    mediaType?.startsWith(media)
  ) {
    return {
      providerOptions: {
        [ApiProvider.OPENROUTER]: { reasoning: { enabled: false } },
      },
    };
  }
  const reasoning = mediaType?.startsWith("image/")
    ? conciseReasoningEffort(model)
    : null;
  return reasoning ? { providerOptions: reasoning.providerOptions } : {};
}

import type { generateText } from "ai";

import { ApiProvider } from "../../../models/models";
import { AudioVisionModelId, VideoVisionModelId } from "../../vision-models";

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

/** Call options of a media description: thinking off where it eats the answer. */
export function describeMediaOptions(
  model: { id: string; apiProvider: ApiProvider },
  mediaType: string | undefined,
): Pick<Parameters<typeof generateText>[0], "providerOptions"> {
  const media = DESCRIBES_WITHOUT_THINKING[model.id];
  return model.apiProvider === ApiProvider.OPENROUTER &&
    media !== undefined &&
    mediaType?.startsWith(media)
    ? {
        providerOptions: {
          [ApiProvider.OPENROUTER]: { reasoning: { enabled: false } },
        },
      }
    : {};
}

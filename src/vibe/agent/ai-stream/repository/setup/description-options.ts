import type { generateText } from "ai";

import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import { ChatModelId } from "../../models";
import { AudioVisionModelId, VideoVisionModelId } from "../../vision-models";
import { conciseReasoningEffort, effortForRoute } from "../reasoning-effort";

const DEEPSEEK_IMAGE_MODEL_ID: string =
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;

/** OpenRouter models that spend a media description on thinking. */
const DESCRIBES_WITHOUT_THINKING: Readonly<Record<string, readonly string[]>> =
  {
    // Both the clip and its JPEG frames came back with only reasoning tokens.
    [VideoVisionModelId.QWEN_3_8_FLASH]: ["video/", "image/"],
    // Prod Dec 24-26: MiMo Flash returned 22 audio descriptions with no text.
    // The sampled one spent 2,332 of its 2,333 output tokens on reasoning.
    // OpenRouter billed them and no customer was charged.
    [AudioVisionModelId.MIMO_V2_6_FLASH]: ["audio/"],
    [AudioVisionModelId.MIMO_V2_6_PRO]: ["audio/"],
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
  if (
    model.apiProvider === ApiProvider.OPENROUTER &&
    mediaType &&
    DESCRIBES_WITHOUT_THINKING[model.id]?.some((prefix) =>
      mediaType.startsWith(prefix),
    )
  ) {
    return {
      providerOptions: {
        [ApiProvider.OPENROUTER]: { reasoning: { enabled: false } },
      },
    };
  }
  if (!mediaType?.startsWith("image/")) {
    return {};
  }
  // OpenUncensored's DeepSeek spends reasoning tokens before it writes
  // the image description that the answer model needs.
  const reasoning =
    model.id === DEEPSEEK_IMAGE_MODEL_ID &&
    model.apiProvider === ApiProvider.OPENUNCENSORED
      ? effortForRoute(model, "none")
      : conciseReasoningEffort(model);
  return reasoning ? { providerOptions: reasoning.providerOptions } : {};
}

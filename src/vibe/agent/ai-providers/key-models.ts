/** Which models a provider key brings. Safe in the browser. */

import {
  getTtsEngineId,
  ttsModelDefinitions,
} from "../media/text-to-speech/models";
import { allModelDefinitions } from "../models/all-models";
import { ApiProvider } from "../models/models";

/** The routes a key opens. They stop when its account is refused. */
export const KEY_ROUTES: Record<string, readonly string[] | undefined> = {
  OPENROUTER_API_KEY: [ApiProvider.OPENROUTER],
  NANO_GPT_API_KEY: [ApiProvider.NANO_GPT],
  VENICE_AI_API_KEY: [ApiProvider.VENICE_AI],
  GAB_AI_API_KEY: [ApiProvider.GAB_AI],
  UNCENSORED_AI_API_KEY: [ApiProvider.UNCENSORED_AI],
  FREEDOMGPT_API_KEY: [ApiProvider.FREEDOMGPT],
  OPENUNCENSORED_API_KEY: [ApiProvider.OPENUNCENSORED],
  COMPUTE_CHEAP_API_KEY: [ApiProvider.COMPUTE_CHEAP],
  MODELSLAB_API_KEY: [ApiProvider.MODELSLAB],
  AIMLAPI_API_KEY: [ApiProvider.AIMLAPI],
  REPLICATE_API_TOKEN: [ApiProvider.REPLICATE],
  FAL_AI_API_KEY: [ApiProvider.FAL_AI],
  ELEVENLABS_API_KEY: [ApiProvider.ELEVENLABS],
  DEEPGRAM_API_KEY: [ApiProvider.DEEPGRAM],
  OPENAI_API_KEY: [
    ApiProvider.OPENAI_IMAGES,
    ApiProvider.OPENAI_TTS,
    ApiProvider.OPENAI_STT,
  ],
  EDEN_AI_API_KEY: [ApiProvider.EDEN_AI_TTS, ApiProvider.EDEN_AI_STT],
};

const voices = new Set(Object.values(ttsModelDefinitions));

/** Names of the models a key can run. The voices of one engine count once. */
export function modelsOfKey(envKey: string): string[] {
  const routes = KEY_ROUTES[envKey] ?? [];
  const names = new Set<string>();
  for (const definition of allModelDefinitions) {
    if (
      definition.enabled !== false &&
      definition.providers.some(({ apiProvider }) =>
        routes.includes(apiProvider),
      )
    ) {
      names.add(
        (voices.has(definition) &&
          getTtsEngineId(definition)?.split("/").at(-1)) ||
          definition.name,
      );
    }
  }
  return [...names];
}

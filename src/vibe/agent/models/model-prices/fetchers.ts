/**
 * Every provider we read prices from: the price update writes from this list,
 * the catalog scan reports from it.
 */

import "server-only";

import { ApiProvider } from "../models";
import { AimlApiPriceFetcher } from "./providers/aiml-api";
import type { PriceFetcher } from "./providers/base";
import { EdenAiPriceFetcher } from "./providers/eden-ai";
import { ElevenLabsPriceFetcher } from "./providers/elevenlabs";
import { FalAiPriceFetcher } from "./providers/fal-ai";
import { FreedomGptPriceFetcher } from "./providers/freedomgpt";
import { GabAiPriceFetcher } from "./providers/gab-ai";
import { ModelslabPriceFetcher } from "./providers/modelslab";
import { NanoGptPriceFetcher } from "./providers/nano-gpt";
import { OpenAiImagePriceFetcher } from "./providers/openai-images";
import { OpenAiSttPriceFetcher } from "./providers/openai-stt";
import { OpenAiTtsPriceFetcher } from "./providers/openai-tts";
import { OpenRouterAudioPriceFetcher } from "./providers/openrouter-audio";
import { OpenRouterImagePriceFetcher } from "./providers/openrouter-image";
import { OpenRouterTokenPriceFetcher } from "./providers/openrouter-token";
import { OpenRouterVideoPriceFetcher } from "./providers/openrouter-video";
import { OpenUncensoredPriceFetcher } from "./providers/openuncensored";
import { ReplicatePriceFetcher } from "./providers/replicate";
import { UncensoredAiPriceFetcher } from "./providers/uncensored-ai";
import { VenicePriceFetcher } from "./providers/venice-ai";
import { WebSearchToolPriceFetcher } from "./providers/web-search-tools";

/** Their price page refuses automated readers, so a person checks the prices. */
export const HAND_CHECKED_PROVIDERS: readonly ApiProvider[] = [
  ApiProvider.DEEPGRAM,
];

/** Without the relay fetcher: it needs the results of all others first. */
export const PRICE_FETCHERS: readonly PriceFetcher[] = [
  new AimlApiPriceFetcher(),
  new EdenAiPriceFetcher(),
  new ElevenLabsPriceFetcher(),
  new FalAiPriceFetcher(),
  new FreedomGptPriceFetcher(),
  new GabAiPriceFetcher(),
  new ModelslabPriceFetcher(),
  new NanoGptPriceFetcher(),
  new OpenAiImagePriceFetcher(),
  new OpenAiSttPriceFetcher(),
  new OpenAiTtsPriceFetcher(),
  new OpenRouterAudioPriceFetcher(),
  new OpenRouterImagePriceFetcher(),
  new OpenRouterTokenPriceFetcher(),
  new OpenRouterVideoPriceFetcher(),
  new OpenUncensoredPriceFetcher(),
  new ReplicatePriceFetcher(),
  new UncensoredAiPriceFetcher(),
  new VenicePriceFetcher(),
  new WebSearchToolPriceFetcher(),
];

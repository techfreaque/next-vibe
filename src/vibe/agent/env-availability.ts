import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";

import { isDegradedPublicDocument } from "../platforms/web/middleware/public-document.server";
import { refreshNanoGptCatalogModelHolds } from "./ai-stream/providers/nano-gpt-model-availability";
import {
  activeProviderAccountRouteHolds,
  activeProviderFamilyRouteHolds,
  activeProviderModelHolds,
} from "./ai-stream/providers/route-stall-breaker";
import {
  agentPublicFlags,
  getUncensoredAiApiKeyEnvName,
  getWalletProviderApiKeyEnvName,
  resolveWalletProviderApiKey,
} from "./env";
import type { HeldRoute } from "./route-availability";

export interface AgentEnvAvailability {
  openRouter: boolean;
  claudeCode: boolean;
  voice: boolean;
  braveSearch: boolean;
  mojeekSearch: boolean;
  yepSearch: boolean;
  kagiSearch: boolean;
  anySearch: boolean;
  uncensoredAI: boolean;
  freedomGPT: boolean;
  gabAI: boolean;
  /**
   * Gab Plus plan routes for other vendors' models (catalog `quotaFirst`,
   * GAB_PLAN_ROUTES_ENABLED). Optional so hand-built availability objects
   * (tests, fixtures) default to "off".
   */
  gabPlanRoutes?: boolean;
  veniceAI: boolean;
  veniceApiKeyEnvName?: string;
  nanoGPT: boolean;
  nanoGptApiKeyEnvName?: string;
  /**
   * OpenUncensored (optional route provider). Optional so hand-built
   * availability objects (tests, fixtures) default to "not configured".
   */
  openUncensored?: boolean;
  /**
   * compute.cheap (optional route provider). Optional so hand-built
   * availability objects (tests, fixtures) default to "not configured".
   */
  computeCheap?: boolean;
  scrappey: boolean;
  openAiImages: boolean;
  openAiStt: boolean;
  replicate: boolean;
  falAi: boolean;
  modelsLab: boolean;
  modelsLabApiKeyEnvName?: string;
  /**
   * AI/ML API (optional media provider). Optional so hand-built availability
   * objects (tests, fixtures) default to "not configured".
   */
  aimlApi?: boolean;
  edenAiStt: boolean;
  deepgram: boolean;
  openAiTts: boolean;
  edenAiTts: boolean;
  elevenlabs: boolean;
  /** True when any active connection has isInferenceProvider or forceSystemProvider */
  unbottledSystem: boolean;
  /** True when any active connection has forceSystemProvider — overrides all user model choices */
  unbottledForce: boolean;
  /**
   * Routes the provider reported down right now (account and model holds on this node),
   * read with isRouteProviderPaused (route-availability.ts). Optional so
   * hand-built availability objects (tests, fixtures) list none.
   */
  heldRoutes?: readonly HeldRoute[];
}

// Read directly from agentPublicFlags (derived from server API keys in env.ts)
// rather than agentClientEnv, which is frozen at module-init time and may be
// evaluated before env.ts has run its process.env side-effect — causing all
// provider flags to read as false regardless of which keys are configured.
const envAvailability: AgentEnvAvailability = (() => {
  const braveSearch = agentPublicFlags.NEXT_PUBLIC_AGENT_BRAVE_SEARCH;
  const mojeekSearch = agentPublicFlags.NEXT_PUBLIC_AGENT_MOJEEK_SEARCH;
  const yepSearch = agentPublicFlags.NEXT_PUBLIC_AGENT_YEP_SEARCH;
  const kagiSearch = agentPublicFlags.NEXT_PUBLIC_AGENT_KAGI_SEARCH;

  return {
    openRouter: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_ROUTER,
    claudeCode: agentPublicFlags.NEXT_PUBLIC_AGENT_CLAUDE_CODE,
    voice: agentPublicFlags.NEXT_PUBLIC_AGENT_VOICE,
    braveSearch,
    mojeekSearch,
    yepSearch,
    kagiSearch,
    anySearch: braveSearch || mojeekSearch || yepSearch || kagiSearch,
    uncensoredAI: agentPublicFlags.NEXT_PUBLIC_AGENT_UNCENSORED_AI,
    freedomGPT: agentPublicFlags.NEXT_PUBLIC_AGENT_FREEDOM_GPT,
    gabAI: agentPublicFlags.NEXT_PUBLIC_AGENT_GAB_AI,
    gabPlanRoutes: agentPublicFlags.NEXT_PUBLIC_AGENT_GAB_PLAN_ROUTES,
    veniceAI: agentPublicFlags.NEXT_PUBLIC_AGENT_VENICE_AI,
    veniceApiKeyEnvName: getWalletProviderApiKeyEnvName("veniceAI"),
    nanoGPT: agentPublicFlags.NEXT_PUBLIC_AGENT_NANO_GPT,
    nanoGptApiKeyEnvName: getWalletProviderApiKeyEnvName("nanoGPT"),
    openUncensored: agentPublicFlags.NEXT_PUBLIC_AGENT_OPENUNCENSORED,
    computeCheap: agentPublicFlags.NEXT_PUBLIC_AGENT_COMPUTE_CHEAP,
    scrappey: agentPublicFlags.NEXT_PUBLIC_AGENT_SCRAPPEY,
    openAiImages: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_AI_IMAGES,
    openAiStt: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_AI_STT,
    replicate: agentPublicFlags.NEXT_PUBLIC_AGENT_REPLICATE,
    falAi: agentPublicFlags.NEXT_PUBLIC_AGENT_FAL_AI,
    modelsLab: agentPublicFlags.NEXT_PUBLIC_AGENT_MODELS_LAB,
    modelsLabApiKeyEnvName: getWalletProviderApiKeyEnvName("modelsLab"),
    aimlApi: agentPublicFlags.NEXT_PUBLIC_AGENT_AIMLAPI,
    edenAiStt: agentPublicFlags.NEXT_PUBLIC_AGENT_EDEN_AI_STT,
    deepgram: agentPublicFlags.NEXT_PUBLIC_AGENT_DEEPGRAM,
    openAiTts: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_AI_TTS,
    edenAiTts: agentPublicFlags.NEXT_PUBLIC_AGENT_EDEN_AI_TTS,
    elevenlabs: agentPublicFlags.NEXT_PUBLIC_AGENT_ELEVENLABS,
    // Env alone knows nothing about live connections; getEnvAvailability()
    // fills these from the connections DB.
    unbottledSystem: false,
    unbottledForce: false,
  };
})();

export const PROVIDER_SETUP_INSTRUCTIONS = {
  openRouter: {
    envKey: "OPENROUTER_API_KEY",
    url: "https://openrouter.ai/keys",
    label: "OpenRouter",
  },
  claudeCode: {
    envKey: "CLAUDE_CODE_ENABLED",
    url: "https://claude.ai/code",
    label: "Claude Code",
  },
  voice: {
    envKey: "EDEN_AI_API_KEY",
    url: "https://app.edenai.run/user/settings#api",
    label: "Eden AI (Voice/TTS)",
  },
  braveSearch: {
    envKey: "BRAVE_SEARCH_API_KEY",
    url: "https://api.search.brave.com/app/keys",
    label: "Brave Search",
  },
  mojeekSearch: {
    envKey: "MOJEEK_API_KEY",
    url: "https://www.mojeek.com/services/search/web-search-api/",
    label: "Mojeek",
  },
  yepSearch: {
    envKey: "YEP_API_KEY",
    url: "https://platform.yep.com",
    label: "Yep",
  },
  kagiSearch: {
    envKey: "KAGI_API_KEY",
    url: "https://kagi.com/settings?p=api",
    label: "Kagi",
  },
  uncensoredAI: {
    envKey: "UNCENSORED_AI_API_KEY",
    url: "https://uncensored.ai",
    label: "Uncensored.ai",
  },
  freedomGPT: {
    envKey: "FREEDOMGPT_API_KEY",
    url: "https://freedomgpt.com",
    label: "FreedomGPT",
  },
  gabAI: {
    envKey: "GAB_AI_API_KEY",
    url: "https://gab.ai",
    label: "Gab AI",
  },
  veniceAI: {
    envKey: "VENICE_AI_API_KEY",
    url: "https://venice.ai",
    label: "Venice AI",
  },
  nanoGPT: {
    envKey: "NANO_GPT_API_KEY",
    url: "https://nano-gpt.com/api",
    label: "NanoGPT",
  },
  openUncensored: {
    envKey: "OPENUNCENSORED_API_KEY",
    url: "https://openuncensored.com/credits",
    label: "OpenUncensored",
  },
  computeCheap: {
    envKey: "COMPUTE_CHEAP_API_KEY",
    url: "https://compute.cheap",
    label: "compute.cheap",
  },
  scrappey: {
    envKey: "SCRAPPEY_API_KEY",
    url: "https://scrappey.com",
    label: "Scrappey",
  },
  openAiImages: {
    envKey: "OPENAI_API_KEY",
    url: "https://platform.openai.com/api-keys",
    label: "OpenAI Images (DALL-E)",
  },
  replicate: {
    envKey: "REPLICATE_API_TOKEN",
    url: "https://replicate.com/account/api-tokens",
    label: "Replicate",
  },
  falAi: {
    envKey: "FAL_AI_API_KEY",
    url: "https://fal.ai/dashboard/keys",
    label: "Fal.ai",
  },
  modelsLab: {
    envKey: "MODELSLAB_API_KEY",
    url: "https://modelslab.com/account/api",
    label: "ModelsLab",
  },
  aimlApi: {
    envKey: "AIMLAPI_API_KEY",
    url: "https://aimlapi.com/app/keys",
    label: "AI/ML API",
  },
  openAiStt: {
    envKey: "OPENAI_API_KEY",
    url: "https://platform.openai.com/api-keys",
    label: "OpenAI Whisper (STT)",
  },
  edenAiStt: {
    envKey: "EDEN_AI_API_KEY",
    url: "https://app.edenai.run/user/settings#api",
    label: "Eden AI (STT)",
  },
  deepgram: {
    envKey: "DEEPGRAM_API_KEY",
    url: "https://console.deepgram.com",
    label: "Deepgram",
  },
  openAiTts: {
    envKey: "OPENAI_API_KEY",
    url: "https://platform.openai.com/api-keys",
    label: "OpenAI TTS",
  },
  edenAiTts: {
    envKey: "EDEN_AI_API_KEY",
    url: "https://app.edenai.run/user/settings#api",
    label: "Eden AI TTS",
  },
  elevenlabs: {
    envKey: "ELEVENLABS_API_KEY",
    url: "https://elevenlabs.io/app/settings/api-keys",
    label: "ElevenLabs",
  },
} as const;

export function getNanoGptSetup(): {
  apiKey: string | undefined;
  envKey: string;
  label: string;
  url: string;
} {
  return {
    ...PROVIDER_SETUP_INSTRUCTIONS.nanoGPT,
    envKey: getWalletProviderApiKeyEnvName("nanoGPT"),
    apiKey: resolveWalletProviderApiKey("nanoGPT"),
  };
}

export function buildMissingKeyMessage(
  provider: keyof typeof PROVIDER_SETUP_INSTRUCTIONS,
): string {
  const info = PROVIDER_SETUP_INSTRUCTIONS[provider];
  const envKey =
    provider === "veniceAI" ||
    provider === "modelsLab" ||
    provider === "nanoGPT"
      ? getWalletProviderApiKeyEnvName(provider)
      : provider === "uncensoredAI"
        ? getUncensoredAiApiKeyEnvName()
        : info.envKey;
  // eslint-disable-next-line i18next/no-literal-string
  return `${info.label} API key not configured. Add ${envKey}=<your-key> to your .env file. Get your key at ${info.url}`;
}

/**
 * Full instance availability — env flags plus live connections-DB inference
 * state. Server-only: reads the connections table. Client surfaces get
 * this value passed down from the page into AgentAvailabilityProvider.
 */
export async function getEnvAvailability(): Promise<AgentEnvAvailability> {
  const withHeldRoutes = (
    availability: AgentEnvAvailability,
  ): AgentEnvAvailability => {
    const now = Date.now();
    const heldRoutes = [
      ...activeProviderAccountRouteHolds(now),
      ...activeProviderFamilyRouteHolds(now),
      ...activeProviderModelHolds(now).map(
        ({ apiProvider, providerModel, until, code }) => ({
          apiProvider,
          providerModel,
          until,
          code,
        }),
      ),
    ];
    return heldRoutes.length === 0
      ? availability
      : { ...availability, heldRoutes };
  };
  if (await isDegradedPublicDocument()) {
    return withHeldRoutes(envAvailability);
  }
  if (envAvailability.nanoGPT && coreEnv.NODE_ENV !== Environment.TEST) {
    void refreshNanoGptCatalogModelHolds();
  }
  try {
    // Lean module on purpose — see inference-state.ts. Never route this
    // through remote-connection/routing: the root layout calls it on every
    // page, and that graph bundles every endpoint widget into the client.
    const { getInstanceInferenceState } =
      await import("next-vibe/remote-connection/inference-state");
    const { hasSystem, forceSystem } = await getInstanceInferenceState();
    return withHeldRoutes({
      ...envAvailability,
      unbottledSystem: hasSystem,
      unbottledForce: forceSystem,
    });
  } catch {
    // No reachable database (CLI without one, cold boot, outage). Env flags are
    // still the truth for every non-relayed provider, so degrade to those
    // instead of failing the caller.
    return withHeldRoutes(envAvailability);
  }
}

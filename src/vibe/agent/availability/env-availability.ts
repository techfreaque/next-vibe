import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { Environment } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";

import { isDegradedPublicDocument } from "../../platforms/web/middleware/public-document.server";
import { refreshNanoGptCatalogModelHolds } from "../ai-stream/providers/nano-gpt/nano-gpt-model-availability";
import {
  activeProviderAccountRouteHolds,
  activeProviderFamilyRouteHolds,
  activeProviderModelHolds,
} from "../ai-stream/providers/routing/route-stall-breaker";
import { agentPublicFlags, resolveWalletProviderApiKey } from "../env";
import { applyInstallationModels } from "../models/access/installation-store";
import type { InstallationModels } from "../models/access/rules";
import type { MeasuredAnswers } from "../models/pricing/answer-price";
import { getMeasuredAnswers } from "../models/pricing/measured-answers.server";
import { agentAvailabilityStore } from "./env-availability-state";
import type { EndedRoute, HeldRoute } from "./route-availability";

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
  nanoGPT: boolean;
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
  endedRoutes?: readonly EndedRoute[];
  /**
   * Approved models, default models and models on own servers. Absent while
   * the installation decided nothing: every model that runs here is approved.
   */
  installationModels?: InstallationModels;
  /** What answers cost here; absent until enough of them are measured. */
  measuredAnswers?: MeasuredAnswers;
}

// Read directly from agentPublicFlags (derived from server API keys in env.ts)
// rather than agentClientEnv, which is frozen at module-init time and may be
// evaluated before env.ts has run its process.env side-effect — causing all
// provider flags to read as false regardless of which keys are configured.
/** Providers with a key on this instance; live connections are not in it. */
export const envAvailability: AgentEnvAvailability = (() => {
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
    nanoGPT: agentPublicFlags.NEXT_PUBLIC_AGENT_NANO_GPT,
    openUncensored: agentPublicFlags.NEXT_PUBLIC_AGENT_OPENUNCENSORED,
    computeCheap: agentPublicFlags.NEXT_PUBLIC_AGENT_COMPUTE_CHEAP,
    scrappey: agentPublicFlags.NEXT_PUBLIC_AGENT_SCRAPPEY,
    openAiImages: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_AI_IMAGES,
    openAiStt: agentPublicFlags.NEXT_PUBLIC_AGENT_OPEN_AI_STT,
    replicate: agentPublicFlags.NEXT_PUBLIC_AGENT_REPLICATE,
    falAi: agentPublicFlags.NEXT_PUBLIC_AGENT_FAL_AI,
    modelsLab: agentPublicFlags.NEXT_PUBLIC_AGENT_MODELS_LAB,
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

// Modules that also run in the browser read it from the store. A page render
// replaces it with the live state.
if (agentAvailabilityStore.getState().availability === null) {
  agentAvailabilityStore.setState({ availability: envAvailability });
}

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
    apiKey: resolveWalletProviderApiKey("nanoGPT"),
  };
}

export function buildMissingKeyMessage(
  provider: keyof typeof PROVIDER_SETUP_INSTRUCTIONS,
): string {
  const info = PROVIDER_SETUP_INSTRUCTIONS[provider];
  // eslint-disable-next-line i18next/no-literal-string
  return `${info.label} API key not configured. Add ${info.envKey}=<your-key> to your .env file. Get your key at ${info.url}`;
}

async function getEndedRouteAvailability(): Promise<readonly EndedRoute[]> {
  try {
    const { getCachedEndedRoutes } =
      await import("../ai-stream/providers/routing/ended-route-cache");
    return await getCachedEndedRoutes();
  } catch (error) {
    createEndpointLogger(false, defaultLocale).error(
      "[Model routes] Could not read provider retirements",
      error instanceof Error ? error : String(error),
    );
    return [];
  }
}

async function getConnectedInferenceAvailability(): Promise<
  Pick<AgentEnvAvailability, "unbottledSystem" | "unbottledForce">
> {
  try {
    // Keep the root layout on the lean inference-state module. Importing
    // remote-connection/routing pulls the endpoint registry into its graph.
    const { getInstanceInferenceState } =
      await import("next-vibe/remote-connection/inference-state");
    const { hasSystem, forceSystem } = await getInstanceInferenceState();
    return { unbottledSystem: hasSystem, unbottledForce: forceSystem };
  } catch {
    // CLI, cold boot, or an outage can make connection state unavailable.
    return { unbottledSystem: false, unbottledForce: false };
  }
}

async function getInstallationModelDecisions(): Promise<
  InstallationModels | undefined
> {
  const { readInstallationModels } =
    await import("../models/access/store.server");
  return await readInstallationModels();
}

/**
 * Server-only snapshot of configured providers, connected inference, and route
 * health. Database-degraded public documents use env flags and in-memory holds.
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
    const measuredAnswers = getMeasuredAnswers();
    return {
      ...availability,
      ...(heldRoutes.length > 0 && { heldRoutes }),
      ...(measuredAnswers && { measuredAnswers }),
    };
  };
  if (await isDegradedPublicDocument()) {
    return withHeldRoutes(envAvailability);
  }
  if (envAvailability.nanoGPT && coreEnv.NODE_ENV !== Environment.TEST) {
    void refreshNanoGptCatalogModelHolds();
  }
  const [connectedInference, endedRoutes, installationModels] =
    await Promise.all([
      getConnectedInferenceAvailability(),
      getEndedRouteAvailability(),
      getInstallationModelDecisions(),
    ]);
  const availability = withHeldRoutes({
    ...envAvailability,
    ...connectedInference,
    ...(endedRoutes.length > 0 && { endedRoutes }),
    ...(installationModels && { installationModels }),
  });
  applyInstallationModels(availability);
  return availability;
}

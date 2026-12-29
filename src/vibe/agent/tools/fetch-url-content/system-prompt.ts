/* eslint-disable i18next/no-literal-string */
import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { VibeMode } from "next-vibe/env/env-util";

import type {
  SystemPromptFragment,
  SystemPromptServerParams,
} from "../../ai-stream/system-prompt/types";
import { selfHostPageUrl } from "./self-host-guidance";

/**
 * Returns true only when web tools execute on the hosted cloud servers:
 * - instance runs in VibeMode.CLOUD (not VibeMode.AGENT self-hosted or VibeMode.DEV)
 * - tools are enabled for this turn
 * - the turn is not a model-pipe relay executing tools on the user's connected
 *   local instance (suppressSelfIdentity)
 */
export function isHostedWebToolExecution(
  params: Pick<
    SystemPromptServerParams,
    "toolsDisabled" | "suppressSelfIdentity"
  >,
  vibeMode: VibeMode = coreEnv.NEXT_PUBLIC_VIBE_MODE,
): boolean {
  if (params.toolsDisabled || params.suppressSelfIdentity) {
    return false;
  }
  return vibeMode === VibeMode.CLOUD;
}

export function buildHostedWebToolsHint(
  params: Pick<
    SystemPromptServerParams,
    "locale" | "toolsDisabled" | "suppressSelfIdentity"
  >,
  vibeMode: VibeMode = coreEnv.NEXT_PUBLIC_VIBE_MODE,
): string | null {
  if (!isHostedWebToolExecution(params, vibeMode)) {
    return null;
  }
  const selfHostUrl = selfHostPageUrl(params.locale);
  return `Hosted web tools (fetch, scrape, browser) run from our servers. Use hosted fetch for public pages. It filters third-party sign-in and admin pages, keyed database APIs, scheduled-job endpoints, recon probes, and people-search or profile aggregation. When fetch returns a self-hosting link, share it with the user for work they are authorized to do. Do not retry a filtered request through another hosted tool. The self-hosted browser runs on the user's own infrastructure. Link ${selfHostUrl}.`;
}

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const hostedWebToolsFragment: SystemPromptFragment = {
  id: "hosted-web-tools",
  placement: "leading",
  priority: 125, // Immediately after web (120)
  build: async (params) => buildHostedWebToolsHint(params),
};

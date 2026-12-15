/**
 * Coding Agent Route Handler
 * Dispatches to the selected provider (Claude Code, OpenCode, Codex, or Antigravity).
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { endpoints } from "./definition";
import { CodingAgentRouteRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: (params) => CodingAgentRouteRepository.run(params),
  },
});

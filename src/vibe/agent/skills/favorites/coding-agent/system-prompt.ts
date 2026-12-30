/* eslint-disable i18next/no-literal-string */
import "server-only";

import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { promptToolFilter } from "../../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../../ai-stream/system-prompt/types";
import { CodingAgentFavoriteRepository } from "./repository";

/** Tells the chat which of the person's own agents takes coding work. */
export const codingAgentFragment: SystemPromptFragment = {
  id: "coding-agent",
  placement: "leading",
  priority: 610,
  build: async (params) => {
    const { user, logger } = params;
    if (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN)) {
      return null;
    }
    try {
      const agents = await CodingAgentFavoriteRepository.readCodingAgents(
        user.id,
      );
      if (
        agents.length === 0 ||
        !(await promptToolFilter(params))(AI_RUN_ALIAS)
      ) {
        return null;
      }
      return `## Coding Agent

The user's own coding agents, which run on their subscription in their project folder:
${agents.map(({ agent }) => `- ${agent.name}: favoriteId \`${agent.id}\`, folder ${agent.cwd ?? "not set"}`).join("\n")}

Delegate coding work with \`ai-run\` and one of these as \`favoriteId\`. Pass the full task as the prompt. A \`name\` makes it a session you can continue: message it with \`agent-say\`, end its turn with \`agent-stop\`, read its state with \`agent-list\`.`;
    } catch (error) {
      logger.error("Failed to load coding agents for the system prompt", {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  },
};
